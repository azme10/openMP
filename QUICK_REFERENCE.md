# OpenMP Quick Reference Guide

## 🚀 Quick Start

### Basic Parallel Region
```c
#pragma omp parallel
{
    // Code executed by all threads
    int tid = omp_get_thread_num();
    printf("Hello from thread %d\n", tid);
}
```

### Parallel For Loop
```c
#pragma omp parallel for
for (int i = 0; i < n; i++) {
    array[i] = compute(i);
}
```

---

## 📋 Variable Clauses Cheat Sheet

| Clause | Syntax | Behavior | Use When |
|--------|--------|----------|----------|
| **private** | `private(x)` | Uninitialized copy per thread | Scratch variables |
| **firstprivate** | `firstprivate(x)` | Initialized copy per thread | Need initial value |
| **shared** | `shared(x)` | All threads access same variable | Intentional sharing |
| **reduction** | `reduction(+:sum)` | Each thread has private copy, combined at end | Sum, product, min, max |
| **lastprivate** | `lastprivate(x)` | Last iteration value copied out | Sequential dependency |
| **default** | `default(none)` | Force explicit clause specification | Safety! |

### Reduction Operators
```c
reduction(+:x)    // Addition
reduction(*:x)    // Multiplication
reduction(min:x)  // Minimum
reduction(max:x)  // Maximum
reduction(&:x)    // Bitwise AND
reduction(|:x)    // Bitwise OR
reduction(^:x)    // Bitwise XOR
```

---

## 🔄 Loop Scheduling

### Schedule Types
```c
// Static: Divide iterations evenly (default)
#pragma omp parallel for schedule(static)

// Static with chunk size
#pragma omp parallel for schedule(static, 100)

// Dynamic: Threads grab chunks as they finish
#pragma omp parallel for schedule(dynamic)

// Dynamic with chunk size
#pragma omp parallel for schedule(dynamic, 50)

// Guided: Decreasing chunk sizes
#pragma omp parallel for schedule(guided)

// Runtime: Decided at runtime (OMP_SCHEDULE)
#pragma omp parallel for schedule(runtime)

// Auto: Compiler/runtime decides
#pragma omp parallel for schedule(auto)
```

### When to Use Each Schedule

| Schedule | Best For | Example |
|----------|----------|---------|
| `static` | Uniform work, lowest overhead | Matrix operations |
| `dynamic` | Variable work per iteration | Prime checking |
| `guided` | Decreasing work, load balance | Recursive algorithms |
| `runtime` | Testing different schedules | Tuning phase |
| `auto` | Trust compiler | General purpose |

---

## 🔒 Synchronization

### Critical Section
```c
#pragma omp critical
{
    shared_counter++;
}

// Named critical (different names = different locks)
#pragma omp critical(update_sum)
{
    total_sum += local_sum;
}
```

### Atomic Operations
```c
#pragma omp atomic
counter++;

#pragma omp atomic read
x = shared_var;

#pragma omp atomic write
shared_var = x;

#pragma omp atomic update
counter += value;

#pragma omp atomic capture
{
    old_value = counter;
    counter++;
}
```

### Barriers
```c
#pragma omp parallel
{
    do_work_phase1();
    
    #pragma omp barrier  // All threads wait here
    
    do_work_phase2();
}
```

### Single Execution
```c
#pragma omp parallel
{
    #pragma omp single
    {
        printf("This prints once\n");
    }
    // Implicit barrier here
}

#pragma omp single nowait  // No barrier
```

### Master Thread Only
```c
#pragma omp parallel
{
    #pragma omp master
    {
        printf("Only master thread executes this\n");
    }
    // No implicit barrier
}
```

---

## 🎯 Common Patterns

### Pattern 1: Array Sum (BEST WAY)
```c
double sum = 0.0;
#pragma omp parallel for reduction(+:sum)
for (int i = 0; i < n; i++) {
    sum += array[i];
}
```

### Pattern 2: Independent Loop
```c
#pragma omp parallel for
for (int i = 0; i < n; i++) {
    result[i] = compute(input[i]);
}
```

### Pattern 3: Nested Loops
```c
#pragma omp parallel for collapse(2)
for (int i = 0; i < rows; i++) {
    for (int j = 0; j < cols; j++) {
        matrix[i][j] = compute(i, j);
    }
}
```

### Pattern 4: Array Initialization
```c
#pragma omp parallel for schedule(static)
for (int i = 0; i < n; i++) {
    array[i] = initial_value;
}
```

### Pattern 5: Search with Early Exit
```c
int found = 0;
#pragma omp parallel for
for (int i = 0; i < n; i++) {
    if (found) continue;  // Skip if already found
    
    if (array[i] == target) {
        #pragma omp critical
        {
            if (!found) {
                found = 1;
                position = i;
            }
        }
    }
}
```

### Pattern 6: Local Buffers
```c
#pragma omp parallel
{
    double local_buffer[BUFFER_SIZE];
    int local_count = 0;
    
    #pragma omp for
    for (int i = 0; i < n; i++) {
        local_buffer[local_count++] = process(data[i]);
        
        if (local_count >= BUFFER_SIZE) {
            #pragma omp critical
            {
                // Flush local buffer to global
                flush_buffer(local_buffer, local_count);
                local_count = 0;
            }
        }
    }
    
    // Flush remaining
    if (local_count > 0) {
        #pragma omp critical
        {
            flush_buffer(local_buffer, local_count);
        }
    }
}
```

---

## 🛠️ Utility Functions

### Thread Information
```c
#include <omp.h>

int num_threads = omp_get_num_threads();      // Current team size
int thread_id = omp_get_thread_num();          // Current thread ID (0 to N-1)
int max_threads = omp_get_max_threads();       // Maximum threads available
int num_procs = omp_get_num_procs();           // Number of processors
int in_parallel = omp_in_parallel();           // 1 if in parallel region

// Set number of threads
omp_set_num_threads(8);
```

### Timing
```c
double start_time = omp_get_wtime();
// ... do work ...
double end_time = omp_get_wtime();
double elapsed = end_time - start_time;
```

### Locks (Advanced)
```c
omp_lock_t lock;
omp_init_lock(&lock);

#pragma omp parallel
{
    omp_set_lock(&lock);
    // Critical section
    omp_unset_lock(&lock);
}

omp_destroy_lock(&lock);
```

---

## ⚠️ Common Pitfalls

### Pitfall 1: Race Condition
```c
// ❌ WRONG: Race condition!
int counter = 0;
#pragma omp parallel for
for (int i = 0; i < n; i++) {
    counter++;  // Multiple threads writing simultaneously
}

// ✅ CORRECT: Use reduction
int counter = 0;
#pragma omp parallel for reduction(+:counter)
for (int i = 0; i < n; i++) {
    counter++;
}
```

### Pitfall 2: Loop-Carried Dependency
```c
// ❌ WRONG: Each iteration depends on previous
#pragma omp parallel for
for (int i = 1; i < n; i++) {
    array[i] = array[i-1] + 1;  // Depends on previous iteration
}

// ✅ CORRECT: Can't parallelize, or restructure algorithm
for (int i = 1; i < n; i++) {
    array[i] = array[i-1] + 1;
}
```

### Pitfall 3: Over-Parallelization
```c
// ❌ WRONG: Too much overhead for small loop
#pragma omp parallel for
for (int i = 0; i < 10; i++) {
    array[i] = i * 2;
}

// ✅ CORRECT: Serial is better for small loops
for (int i = 0; i < 10; i++) {
    array[i] = i * 2;
}
```

### Pitfall 4: False Sharing
```c
// ❌ WRONG: Threads update adjacent array elements
int counters[NUM_THREADS];
#pragma omp parallel
{
    int tid = omp_get_thread_num();
    for (int i = 0; i < ITERATIONS; i++) {
        counters[tid]++;  // Cache line contention!
    }
}

// ✅ CORRECT: Pad to avoid cache line sharing
int counters[NUM_THREADS * 8];  // Assuming 64-byte cache lines
#pragma omp parallel
{
    int tid = omp_get_thread_num();
    for (int i = 0; i < ITERATIONS; i++) {
        counters[tid * 8]++;
    }
}
```

### Pitfall 5: Not Specifying Data-Sharing
```c
// ❌ DANGEROUS: Implicit data-sharing rules
int x = 10;
#pragma omp parallel
{
    x = omp_get_thread_num();  // Race condition!
}

// ✅ CORRECT: Explicit data-sharing
int x = 10;
#pragma omp parallel private(x)
{
    x = omp_get_thread_num();  // Each thread has own copy
}
```

---

## 📊 Performance Tips

### Tip 1: Measure First
```c
double start = omp_get_wtime();
// ... parallel code ...
double time = omp_get_wtime() - start;
printf("Time: %.6f seconds\n", time);
```

### Tip 2: Set Thread Count
```bash
# Environment variable
export OMP_NUM_THREADS=8

# Or in code
omp_set_num_threads(8);
```

### Tip 3: Compiler Optimization
```bash
gcc -fopenmp -O3 -march=native program.c -o program
```

### Tip 4: NUMA Awareness
```bash
# Pin threads to cores
export OMP_PROC_BIND=true

# Control thread placement
export OMP_PLACES=cores
```

---

## 🔍 Debugging Tips

### Enable Warnings
```c
// Force explicit data-sharing clauses
#pragma omp parallel default(none) shared(array, n) private(i)
```

### Debug Print
```c
#pragma omp parallel
{
    #pragma omp critical
    {
        printf("Thread %d of %d\n", 
               omp_get_thread_num(), 
               omp_get_num_threads());
    }
}
```

### Conditional Compilation
```c
#ifdef _OPENMP
    printf("OpenMP enabled with %d threads\n", omp_get_max_threads());
#else
    printf("OpenMP disabled\n");
#endif
```

---

## 📚 Additional Resources

### Environment Variables
```bash
OMP_NUM_THREADS=8        # Set thread count
OMP_SCHEDULE="dynamic"   # Set schedule type
OMP_PROC_BIND=true       # Thread affinity
OMP_PLACES=cores         # Thread placement
OMP_DISPLAY_ENV=true     # Show OpenMP settings
```

### Compilation Flags
```bash
gcc -fopenmp             # Enable OpenMP
gcc -fopenmp -O3         # With optimization
gcc -fopenmp -g          # With debug symbols
```

### Verification
```bash
# Check OpenMP version
echo | gcc -fopenmp -dM -E - | grep -i openmp

# Run with specific threads
OMP_NUM_THREADS=4 ./program
```

---

## 🎓 Decision Tree

```
Need to parallelize a loop?
│
├─ Iterations independent? ─ YES ─> #pragma omp parallel for
│                          └ NO ──> Consider restructuring or serial
│
├─ Need to accumulate? ─────────> Use reduction(+:sum)
│
├─ Variable work per iteration? -> Use schedule(dynamic)
│
├─ Uniform work? ───────────────> Use schedule(static)
│
└─ Small loop (< 1000 iter)? ──> Consider serial
```

---

**Remember**: Correct, measurable, then fast. In that order!
