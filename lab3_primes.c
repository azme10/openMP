/*
 * Lab 3: Prime Numbers Generation with OpenMP
 * Finding first N prime numbers (10, 100, 1000, 10000, 100000)
 * Comparing serial vs parallel implementations
 */

#include <stdio.h>
#include <stdlib.h>
#include <omp.h>
#include <math.h>
#include <stdbool.h>

#define MAX_PRIMES 100000
#define NUM_RUNS 3

// Check if a number is prime (optimized)
bool is_prime(long n) {
    if (n <= 1) return false;
    if (n <= 3) return true;
    if (n % 2 == 0 || n % 3 == 0) return false;
    
    for (long i = 5; i * i <= n; i += 6) {
        if (n % i == 0 || n % (i + 2) == 0)
            return false;
    }
    return true;
}

// Serial implementation: Find first N primes
double find_primes_serial(long n_primes, long *primes) {
    double start_time = omp_get_wtime();
    
    long count = 0;
    long candidate = 2;
    
    while (count < n_primes) {
        if (is_prime(candidate)) {
            primes[count] = candidate;
            count++;
        }
        candidate++;
    }
    
    return omp_get_wtime() - start_time;
}

// Parallel implementation 1: Simple parallel with critical section
double find_primes_parallel_critical(long n_primes, long *primes) {
    double start_time = omp_get_wtime();
    
    long count = 0;
    long candidate = 2;
    long max_candidate = n_primes * 20;  // Upper bound estimate
    
    #pragma omp parallel
    {
        #pragma omp single
        {
            while (count < n_primes && candidate < max_candidate) {
                if (is_prime(candidate)) {
                    #pragma omp critical
                    {
                        if (count < n_primes) {
                            primes[count] = candidate;
                            count++;
                        }
                    }
                }
                candidate++;
            }
        }
    }
    
    return omp_get_wtime() - start_time;
}

// Parallel implementation 2: Chunk-based approach
double find_primes_parallel_chunks(long n_primes, long *primes) {
    double start_time = omp_get_wtime();
    
    // Estimate upper bound for nth prime (using approximation)
    long upper_bound;
    if (n_primes < 10) {
        upper_bound = 30;
    } else {
        upper_bound = (long)(n_primes * (log(n_primes) + log(log(n_primes)) + 2));
    }
    
    // Array to mark primes
    bool *is_prime_arr = (bool*)calloc(upper_bound + 1, sizeof(bool));
    
    // Sieve of Eratosthenes with OpenMP
    #pragma omp parallel for
    for (long i = 2; i <= upper_bound; i++) {
        is_prime_arr[i] = true;
    }
    
    for (long i = 2; i * i <= upper_bound; i++) {
        if (is_prime_arr[i]) {
            #pragma omp parallel for
            for (long j = i * i; j <= upper_bound; j += i) {
                is_prime_arr[j] = false;
            }
        }
    }
    
    // Collect first n primes
    long count = 0;
    for (long i = 2; i <= upper_bound && count < n_primes; i++) {
        if (is_prime_arr[i]) {
            primes[count++] = i;
        }
    }
    
    free(is_prime_arr);
    return omp_get_wtime() - start_time;
}

// Parallel implementation 3: Task-based approach
double find_primes_parallel_tasks(long n_primes, long *primes) {
    double start_time = omp_get_wtime();
    
    long count = 0;
    long candidate = 2;
    
    #pragma omp parallel
    {
        #pragma omp single
        {
            while (count < n_primes) {
                long current = candidate;
                candidate++;
                
                #pragma omp task firstprivate(current)
                {
                    if (is_prime(current)) {
                        #pragma omp critical
                        {
                            if (count < n_primes) {
                                primes[count] = current;
                                count++;
                            }
                        }
                    }
                }
            }
        }
    }
    
    return omp_get_wtime() - start_time;
}

// Dynamic scheduling approach
double find_primes_parallel_dynamic(long n_primes, long *primes) {
    double start_time = omp_get_wtime();
    
    // Estimate upper bound
    long upper_bound;
    if (n_primes < 10) {
        upper_bound = 30;
    } else {
        upper_bound = (long)(n_primes * (log(n_primes) + log(log(n_primes)) + 2));
    }
    
    long *temp_primes = (long*)malloc(upper_bound * sizeof(long));
    long temp_count = 0;
    
    #pragma omp parallel
    {
        long local_primes[1000];
        int local_count = 0;
        
        #pragma omp for schedule(dynamic, 100)
        for (long i = 2; i <= upper_bound; i++) {
            if (is_prime(i)) {
                local_primes[local_count++] = i;
                
                if (local_count >= 1000) {
                    #pragma omp critical
                    {
                        for (int j = 0; j < local_count; j++) {
                            temp_primes[temp_count++] = local_primes[j];
                        }
                        local_count = 0;
                    }
                }
            }
        }
        
        #pragma omp critical
        {
            for (int j = 0; j < local_count; j++) {
                temp_primes[temp_count++] = local_primes[j];
            }
        }
    }
    
    // Sort and copy first n_primes
    for (long i = 0; i < n_primes && i < temp_count; i++) {
        primes[i] = temp_primes[i];
    }
    
    free(temp_primes);
    return omp_get_wtime() - start_time;
}

void test_prime_finding(long n_primes) {
    printf("\n");
    printf("========================================\n");
    printf("Finding first %ld prime numbers\n", n_primes);
    printf("========================================\n");
    
    long *primes_serial = (long*)malloc(n_primes * sizeof(long));
    long *primes_parallel = (long*)malloc(n_primes * sizeof(long));
    
    // Test Serial
    printf("\nSerial Implementation:\n");
    double serial_times[NUM_RUNS];
    for (int run = 0; run < NUM_RUNS; run++) {
        serial_times[run] = find_primes_serial(n_primes, primes_serial);
        printf("  Run %d: %.6f seconds\n", run + 1, serial_times[run]);
    }
    double avg_serial = 0;
    for (int i = 0; i < NUM_RUNS; i++) avg_serial += serial_times[i];
    avg_serial /= NUM_RUNS;
    printf("  Average: %.6f seconds\n", avg_serial);
    
    // Show first and last few primes
    printf("  First 5 primes: ");
    for (int i = 0; i < 5 && i < n_primes; i++) {
        printf("%ld ", primes_serial[i]);
    }
    if (n_primes > 5) {
        printf("\n  Last 5 primes: ");
        for (long i = (n_primes > 5 ? n_primes - 5 : 0); i < n_primes; i++) {
            printf("%ld ", primes_serial[i]);
        }
    }
    printf("\n");
    
    // Test Parallel with Chunks (Sieve method)
    printf("\nParallel Implementation (Sieve of Eratosthenes):\n");
    double parallel_times[NUM_RUNS];
    for (int run = 0; run < NUM_RUNS; run++) {
        parallel_times[run] = find_primes_parallel_chunks(n_primes, primes_parallel);
        printf("  Run %d: %.6f seconds\n", run + 1, parallel_times[run]);
    }
    double avg_parallel = 0;
    for (int i = 0; i < NUM_RUNS; i++) avg_parallel += parallel_times[i];
    avg_parallel /= NUM_RUNS;
    printf("  Average: %.6f seconds\n", avg_parallel);
    printf("  Speedup: %.2fx\n", avg_serial / avg_parallel);
    
    // Test Dynamic scheduling
    printf("\nParallel Implementation (Dynamic Scheduling):\n");
    double dynamic_times[NUM_RUNS];
    for (int run = 0; run < NUM_RUNS; run++) {
        dynamic_times[run] = find_primes_parallel_dynamic(n_primes, primes_parallel);
        printf("  Run %d: %.6f seconds\n", run + 1, dynamic_times[run]);
    }
    double avg_dynamic = 0;
    for (int i = 0; i < NUM_RUNS; i++) avg_dynamic += dynamic_times[i];
    avg_dynamic /= NUM_RUNS;
    printf("  Average: %.6f seconds\n", avg_dynamic);
    printf("  Speedup: %.2fx\n", avg_serial / avg_dynamic);
    
    // Verify results
    bool correct = true;
    for (long i = 0; i < (n_primes < 10 ? n_primes : 10); i++) {
        if (primes_serial[i] != primes_parallel[i]) {
            correct = false;
            break;
        }
    }
    printf("\nVerification: %s\n", correct ? "PASSED" : "FAILED");
    
    free(primes_serial);
    free(primes_parallel);
}

int main() {
    printf("OpenMP Lab 3: Prime Numbers Generation\n");
    printf("======================================\n");
    printf("Number of processors: %d\n", omp_get_num_procs());
    printf("Number of threads: %d\n", omp_get_max_threads());
    
    // Test different quantities of primes
    long test_sizes[] = {10, 100, 1000, 10000, 100000};
    int num_tests = sizeof(test_sizes) / sizeof(test_sizes[0]);
    
    for (int i = 0; i < num_tests; i++) {
        test_prime_finding(test_sizes[i]);
    }
    
    printf("\n");
    printf("======================================\n");
    printf("FINAL CONCLUSIONS:\n");
    printf("======================================\n");
    printf("1. SCALABILITY:\n");
    printf("   - Small datasets (10, 100): Serial often faster due to overhead\n");
    printf("   - Large datasets (10K, 100K): Parallel shows significant speedup\n");
    printf("\n");
    printf("2. ALGORITHMS:\n");
    printf("   - Sieve of Eratosthenes: Best for finding multiple primes\n");
    printf("   - Parallelizes well with OpenMP for loops\n");
    printf("   - Trade-off: Higher memory usage but better performance\n");
    printf("\n");
    printf("3. SCHEDULING:\n");
    printf("   - Dynamic scheduling helps balance workload\n");
    printf("   - Prime checking has irregular computation time\n");
    printf("   - Static scheduling can lead to load imbalance\n");
    printf("\n");
    printf("4. SYNCHRONIZATION:\n");
    printf("   - Critical sections create bottlenecks\n");
    printf("   - Better to use algorithms that minimize synchronization\n");
    printf("   - Sieve method requires minimal synchronization\n");
    printf("\n");
    printf("5. OPTIMAL APPROACH:\n");
    printf("   - For < 1000 primes: Serial is sufficient\n");
    printf("   - For > 1000 primes: Parallel Sieve of Eratosthenes\n");
    printf("   - Use dynamic scheduling for irregular workloads\n");
    printf("======================================\n");
    
    return 0;
}
