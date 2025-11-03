/*
 * Lab 1: HelloWorld with OpenMP - Testing Different Clauses
 * This program demonstrates the behavior of private, firstprivate, and shared variables
 * in OpenMP parallel regions, both inside and outside the parallel region.
 */

#include <stdio.h>
#include <omp.h>

void test_without_clauses() {
    printf("\n=== Test 1: Without Any Clauses ===\n");
    int x = 100;
    
    printf("Before parallel region: x = %d\n", x);
    
    #pragma omp parallel
    {
        int tid = omp_get_thread_num();
        printf("Thread %d: x = %d\n", tid, x);
        x = tid * 10;
        printf("Thread %d: After modification, x = %d\n", tid, x);
    }
    
    printf("After parallel region: x = %d\n", x);
}

void test_with_private() {
    printf("\n=== Test 2: With Private Clause ===\n");
    int x = 100;
    
    printf("Before parallel region: x = %d\n", x);
    
    #pragma omp parallel private(x)
    {
        int tid = omp_get_thread_num();
        printf("Thread %d: x = %d (uninitialized)\n", tid, x);
        x = tid * 10;
        printf("Thread %d: After modification, x = %d\n", tid, x);
    }
    
    printf("After parallel region: x = %d (unchanged)\n", x);
}

void test_with_firstprivate() {
    printf("\n=== Test 3: With FirstPrivate Clause ===\n");
    int x = 100;
    
    printf("Before parallel region: x = %d\n", x);
    
    #pragma omp parallel firstprivate(x)
    {
        int tid = omp_get_thread_num();
        printf("Thread %d: x = %d (initialized with master value)\n", tid, x);
        x = tid * 10;
        printf("Thread %d: After modification, x = %d\n", tid, x);
    }
    
    printf("After parallel region: x = %d (unchanged)\n", x);
}

void test_with_shared() {
    printf("\n=== Test 4: With Shared Clause ===\n");
    int x = 100;
    
    printf("Before parallel region: x = %d\n", x);
    
    #pragma omp parallel shared(x)
    {
        int tid = omp_get_thread_num();
        printf("Thread %d: x = %d (shared among all threads)\n", tid, x);
        // Note: Race condition here! For demonstration only
        x = tid * 10;
        printf("Thread %d: After modification, x = %d\n", tid, x);
    }
    
    printf("After parallel region: x = %d (modified by threads)\n", x);
}

void test_combined_clauses() {
    printf("\n=== Test 5: Combined Clauses ===\n");
    int shared_var = 100;
    int private_var = 200;
    int firstprivate_var = 300;
    
    printf("Before parallel region:\n");
    printf("  shared_var = %d, private_var = %d, firstprivate_var = %d\n", 
           shared_var, private_var, firstprivate_var);
    
    #pragma omp parallel shared(shared_var) private(private_var) firstprivate(firstprivate_var)
    {
        int tid = omp_get_thread_num();
        printf("Thread %d: shared=%d, private=%d, firstprivate=%d\n", 
               tid, shared_var, private_var, firstprivate_var);
        
        shared_var += tid;  // Race condition!
        private_var = tid * 10;
        firstprivate_var += tid;
        
        printf("Thread %d after modification: shared=%d, private=%d, firstprivate=%d\n", 
               tid, shared_var, private_var, firstprivate_var);
    }
    
    printf("After parallel region:\n");
    printf("  shared_var = %d (modified), private_var = %d (unchanged), firstprivate_var = %d (unchanged)\n", 
           shared_var, private_var, firstprivate_var);
}

void test_inside_outside_region() {
    printf("\n=== Test 6: Variable Scope - Inside vs Outside ===\n");
    int outer_var = 100;
    
    printf("Outer variable before parallel region: %d\n", outer_var);
    
    #pragma omp parallel
    {
        int inner_var = omp_get_thread_num() * 5;  // Private by default
        int tid = omp_get_thread_num();
        
        printf("Thread %d: outer_var=%d (shared by default), inner_var=%d (private)\n", 
               tid, outer_var, inner_var);
    }
    
    printf("Outer variable after parallel region: %d\n", outer_var);
    // Note: inner_var is not accessible here (out of scope)
}

int main() {
    printf("OpenMP Lab 1: HelloWorld with Different Clauses\n");
    printf("Number of available processors: %d\n", omp_get_num_procs());
    printf("Max threads: %d\n", omp_get_max_threads());
    printf("================================================\n");
    
    // Set number of threads for consistent output
    omp_set_num_threads(4);
    
    test_without_clauses();
    test_with_private();
    test_with_firstprivate();
    test_with_shared();
    test_combined_clauses();
    test_inside_outside_region();
    
    printf("\n================================================\n");
    printf("CONCLUSIONS:\n");
    printf("1. WITHOUT CLAUSES: Variables are shared by default (race conditions possible)\n");
    printf("2. PRIVATE: Each thread gets its own uninitialized copy\n");
    printf("3. FIRSTPRIVATE: Each thread gets its own copy initialized with the original value\n");
    printf("4. SHARED: All threads access the same variable (requires synchronization)\n");
    printf("5. Variables declared inside parallel region are private by default\n");
    printf("6. Variables declared outside parallel region are shared by default\n");
    printf("================================================\n");
    
    return 0;
}
