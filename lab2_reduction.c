/*
 * Lab 2: Array Sum Reduction with OpenMP
 * Comparing performance of reduction clause vs atomic vs critical
 * Testing with different array dimensions
 */

#include <stdio.h>
#include <stdlib.h>
#include <omp.h>
#include <time.h>
#include <math.h>

#define NUM_RUNS 5  // Number of runs for averaging

// Initialize array with random values
void initialize_array(double *array, long size) {
    for (long i = 0; i < size; i++) {
        array[i] = (double)(rand() % 100) / 10.0;  // Values between 0 and 10
    }
}

// Serial sum for verification
double serial_sum(double *array, long size) {
    double sum = 0.0;
    for (long i = 0; i < size; i++) {
        sum += array[i];
    }
    return sum;
}

// Parallel sum with reduction clause
double parallel_sum_reduction(double *array, long size) {
    double sum = 0.0;
    
    #pragma omp parallel for reduction(+:sum)
    for (long i = 0; i < size; i++) {
        sum += array[i];
    }
    
    return sum;
}

// Parallel sum with atomic
double parallel_sum_atomic(double *array, long size) {
    double sum = 0.0;
    
    #pragma omp parallel for
    for (long i = 0; i < size; i++) {
        #pragma omp atomic
        sum += array[i];
    }
    
    return sum;
}

// Parallel sum with critical
double parallel_sum_critical(double *array, long size) {
    double sum = 0.0;
    
    #pragma omp parallel for
    for (long i = 0; i < size; i++) {
        #pragma omp critical
        {
            sum += array[i];
        }
    }
    
    return sum;
}

// Benchmark function
void benchmark_method(const char *method_name, 
                      double (*sum_func)(double*, long),
                      double *array, long size, double expected_sum) {
    double times[NUM_RUNS];
    double sum_result;
    
    printf("\n%s:\n", method_name);
    
    for (int run = 0; run < NUM_RUNS; run++) {
        double start_time = omp_get_wtime();
        sum_result = sum_func(array, size);
        double end_time = omp_get_wtime();
        times[run] = end_time - start_time;
        
        printf("  Run %d: Time = %.6f seconds, Sum = %.2f\n", 
               run + 1, times[run], sum_result);
    }
    
    // Calculate average time
    double avg_time = 0.0;
    for (int i = 0; i < NUM_RUNS; i++) {
        avg_time += times[i];
    }
    avg_time /= NUM_RUNS;
    
    // Calculate standard deviation
    double std_dev = 0.0;
    for (int i = 0; i < NUM_RUNS; i++) {
        std_dev += (times[i] - avg_time) * (times[i] - avg_time);
    }
    std_dev = sqrt(std_dev / NUM_RUNS);
    
    printf("  Average Time: %.6f seconds (± %.6f)\n", avg_time, std_dev);
    printf("  Verification: Expected=%.2f, Got=%.2f, Error=%.6f\n", 
           expected_sum, sum_result, fabs(expected_sum - sum_result));
}

void test_array_size(long size) {
    printf("\n");
    printf("========================================\n");
    printf("Testing with array size: %ld elements\n", size);
    printf("Array memory: %.2f MB\n", (size * sizeof(double)) / (1024.0 * 1024.0));
    printf("========================================\n");
    
    // Allocate and initialize array
    double *array = (double*)malloc(size * sizeof(double));
    if (array == NULL) {
        printf("Error: Memory allocation failed!\n");
        return;
    }
    
    initialize_array(array, size);
    
    // Calculate serial sum for verification
    double start_time = omp_get_wtime();
    double expected_sum = serial_sum(array, size);
    double serial_time = omp_get_wtime() - start_time;
    
    printf("\nSerial Execution:\n");
    printf("  Time: %.6f seconds\n", serial_time);
    printf("  Sum: %.2f\n", expected_sum);
    
    // Test parallel methods
    benchmark_method("Parallel with REDUCTION", parallel_sum_reduction, array, size, expected_sum);
    benchmark_method("Parallel with ATOMIC", parallel_sum_atomic, array, size, expected_sum);
    benchmark_method("Parallel with CRITICAL", parallel_sum_critical, array, size, expected_sum);
    
    // Calculate speedups
    printf("\n--- Speedup Analysis ---\n");
    
    double reduction_time = 0.0;
    for (int i = 0; i < NUM_RUNS; i++) {
        double t = omp_get_wtime();
        parallel_sum_reduction(array, size);
        reduction_time += omp_get_wtime() - t;
    }
    reduction_time /= NUM_RUNS;
    
    printf("Speedup (Reduction): %.2fx\n", serial_time / reduction_time);
    
    free(array);
}

int main() {
    printf("OpenMP Lab 2: Array Sum Reduction Performance Comparison\n");
    printf("=========================================================\n");
    printf("Number of processors: %d\n", omp_get_num_procs());
    printf("Number of threads: %d\n", omp_get_max_threads());
    
    srand(time(NULL));
    
    // Test different array sizes
    long sizes[] = {
        1000,           // 1K
        10000,          // 10K
        100000,         // 100K
        1000000,        // 1M
        10000000,       // 10M
        100000000       // 100M
    };
    
    int num_sizes = sizeof(sizes) / sizeof(sizes[0]);
    
    for (int i = 0; i < num_sizes; i++) {
        test_array_size(sizes[i]);
    }
    
    printf("\n");
    printf("=========================================================\n");
    printf("FINAL CONCLUSIONS:\n");
    printf("=========================================================\n");
    printf("1. REDUCTION clause is the FASTEST and most efficient method\n");
    printf("   - Optimized by the compiler for parallel accumulation\n");
    printf("   - Each thread maintains a private partial sum\n");
    printf("   - Minimal synchronization overhead\n");
    printf("\n");
    printf("2. ATOMIC is SLOWER than REDUCTION but faster than CRITICAL\n");
    printf("   - Provides lightweight synchronization\n");
    printf("   - Hardware-level atomic operations\n");
    printf("   - Overhead increases with thread contention\n");
    printf("\n");
    printf("3. CRITICAL is the SLOWEST method\n");
    printf("   - Creates a critical section (mutual exclusion)\n");
    printf("   - Only one thread can execute at a time\n");
    printf("   - Severe performance degradation with many threads\n");
    printf("\n");
    printf("4. Performance scales with array size:\n");
    printf("   - Small arrays: Overhead dominates, serial may be faster\n");
    printf("   - Large arrays: Parallel methods show significant speedup\n");
    printf("\n");
    printf("5. RECOMMENDATION: Always use REDUCTION clause for sum operations\n");
    printf("=========================================================\n");
    
    return 0;
}
