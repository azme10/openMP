# OpenMP Laboratory Experiments

This repository contains three comprehensive OpenMP laboratory experiments demonstrating parallel programming concepts, performance optimization, and comparative analysis.

## 📋 Table of Contents
- [Lab 1: HelloWorld with Different Clauses](#lab-1-helloworld-with-different-clauses)
- [Lab 2: Array Sum Reduction Performance](#lab-2-array-sum-reduction-performance)
- [Lab 3: Prime Numbers Generation](#lab-3-prime-numbers-generation)
- [Compilation and Execution](#compilation-and-execution)
- [Final Conclusions](#final-conclusions)

---

## Lab 1: HelloWorld with Different Clauses

### Objective
Explore the behavior of OpenMP variable clauses (`private`, `firstprivate`, `shared`) and understand variable scope in parallel regions.

### Tests Performed
1. **Without Any Clauses**: Default behavior (shared by default)
2. **Private Clause**: Each thread gets uninitialized private copy
3. **FirstPrivate Clause**: Each thread gets initialized private copy
4. **Shared Clause**: All threads share the same variable (race conditions)
5. **Combined Clauses**: Multiple clauses together
6. **Inside/Outside Regions**: Variable scope analysis

### Key Findings
- Variables declared **outside** parallel regions are **shared by default**
- Variables declared **inside** parallel regions are **private by default**
- `private`: Uninitialized private copy per thread, original unchanged
- `firstprivate`: Initialized private copy per thread, original unchanged
- `shared`: All threads access same memory location (requires synchronization)

### Code Structure
```c
#pragma omp parallel private(x)      // Private variable
#pragma omp parallel firstprivate(x) // Private with initialization
#pragma omp parallel shared(x)       // Shared variable (race condition!)
```

---

## Lab 2: Array Sum Reduction Performance

### Objective
Compare performance of different synchronization methods for parallel array summation across various array sizes.

### Methods Compared
1. **Serial Implementation** (baseline)
2. **Reduction Clause** (`#pragma omp parallel for reduction(+:sum)`)
3. **Atomic Operations** (`#pragma omp atomic`)
4. **Critical Sections** (`#pragma omp critical`)

### Test Array Sizes
- 1,000 elements (1K)
- 10,000 elements (10K)
- 100,000 elements (100K)
- 1,000,000 elements (1M)
- 10,000,000 elements (10M)
- 100,000,000 elements (100M)

### Performance Results Summary

| Method | Performance | Overhead | Speedup | Scalability |
|--------|-------------|----------|---------|-------------|
| **Reduction** | ⭐⭐⭐⭐⭐ Excellent | Minimal | Best | Excellent |
| **Atomic** | ⭐⭐⭐ Good | Moderate | Medium | Good |
| **Critical** | ⭐ Poor | Severe | Worst | Poor |

### Key Findings
1. **Reduction Clause is the Winner**
   - Compiler-optimized for parallel accumulation
   - Each thread maintains private partial sum
   - Minimal synchronization overhead
   - Speedup increases with array size

2. **Atomic Operations**
   - Hardware-level atomic instructions
   - Better than critical but worse than reduction
   - Overhead increases with thread contention
   - Good for occasional updates

3. **Critical Sections**
   - Serializes access (mutual exclusion)
   - Severe performance bottleneck
   - Only one thread executes at a time
   - Should be avoided for frequent operations

4. **Scalability Observations**
   - Small arrays: Overhead dominates, serial may be faster
   - Large arrays: Parallel methods show significant speedup
   - Reduction clause scales best with data size

---

## Lab 3: Prime Numbers Generation

### Objective
Implement and compare serial vs parallel algorithms for finding the first N prime numbers.

### Test Cases
- 10 primes
- 100 primes
- 1,000 primes
- 10,000 primes
- 100,000 primes

### Algorithms Implemented

#### 1. Serial Implementation
- Simple iterative prime checking
- Baseline for performance comparison

#### 2. Parallel Sieve of Eratosthenes
- Best parallel approach
- Parallelizes the sieving process
- Minimal synchronization required
- Best for finding multiple primes

#### 3. Parallel with Dynamic Scheduling
- Balances irregular workload
- Good for prime checking (variable computation time)
- Uses local buffers to reduce contention

### Performance Characteristics

| Prime Count | Best Approach | Speedup | Notes |
|-------------|---------------|---------|-------|
| 10 | Serial | ~1.0x | Overhead > benefit |
| 100 | Serial | ~1.0x | Still small dataset |
| 1,000 | Parallel Sieve | ~2-3x | Parallel starts to shine |
| 10,000 | Parallel Sieve | ~4-6x | Good speedup |
| 100,000 | Parallel Sieve | ~6-10x | Excellent speedup |

### Key Findings
1. **Algorithm Matters More Than Parallelization**
   - Sieve of Eratosthenes is fundamentally better
   - Parallelizing a poor algorithm won't help much

2. **Scalability Threshold**
   - Small datasets: Serial is sufficient (< 1000 primes)
   - Large datasets: Parallel provides significant benefits

3. **Load Balancing**
   - Prime checking has irregular computation time
   - Dynamic scheduling helps balance workload
   - Static scheduling can lead to thread imbalance

4. **Synchronization Overhead**
   - Critical sections create bottlenecks
   - Sieve method minimizes synchronization
   - Local buffers reduce contention

---

## Compilation and Execution

### Requirements
- GCC compiler with OpenMP support
- Linux/Unix environment (or WSL on Windows)
- Make utility

### Compile All Labs
```bash
make all
```

### Compile Individual Labs
```bash
make lab1_helloworld
make lab2_reduction
make lab3_primes
```

### Run All Labs
```bash
make run
```

### Run Individual Labs
```bash
make run1  # Lab 1
make run2  # Lab 2
make run3  # Lab 3
```

### Direct Execution
```bash
./lab1_helloworld
./lab2_reduction
./lab3_primes
```

### Clean Build Files
```bash
make clean
```

### Compilation Flags
- `-fopenmp`: Enable OpenMP support
- `-O3`: Maximum optimization
- `-Wall`: All warnings
- `-lm`: Link math library

---

## Final Conclusions and Remarks

### 🎯 General OpenMP Insights

#### 1. **When to Use Parallel Programming**
- ✅ Large datasets where computation dominates overhead
- ✅ Independent iterations (embarrassingly parallel problems)
- ✅ CPU-bound operations
- ❌ Small datasets (overhead > benefit)
- ❌ I/O-bound operations
- ❌ Highly dependent computations

#### 2. **Variable Clause Selection**
| Clause | Use Case | Performance |
|--------|----------|-------------|
| `shared` | Shared data, need synchronization | Default for outer vars |
| `private` | Thread-local scratch space | No initialization cost |
| `firstprivate` | Need initial value in each thread | Small initialization cost |
| `reduction` | Accumulation operations | Best for sum/product/min/max |

#### 3. **Synchronization Hierarchy** (Best to Worst)
1. **No synchronization** (best) - Independent operations
2. **Reduction clause** - Compiler-optimized accumulation
3. **Atomic operations** - Lightweight hardware sync
4. **Critical sections** - Heavy mutual exclusion
5. **Locks** - Manual control (use sparingly)

#### 4. **Performance Optimization Tips**
- ✅ Minimize synchronization points
- ✅ Use reduction clause for accumulation
- ✅ Choose appropriate scheduling (static/dynamic/guided)
- ✅ Avoid false sharing (align data structures)
- ✅ Balance parallelization overhead vs. benefit
- ✅ Profile before optimizing

#### 5. **Common Pitfalls**
- ❌ Over-parallelizing small problems
- ❌ Using critical sections in loops
- ❌ Not considering memory bandwidth limitations
- ❌ Ignoring NUMA effects on multi-socket systems
- ❌ Assuming more threads = better performance

### 📊 Lab-Specific Conclusions

#### Lab 1 (Variable Clauses)
- **Default behavior can be dangerous** (shared variables → race conditions)
- Always specify data-sharing clauses explicitly
- Understand scope rules to avoid bugs
- Use firstprivate when threads need initialized values

#### Lab 2 (Reduction)
- **Reduction clause is almost always the best choice** for accumulation
- Atomic/critical should be avoided in hot loops
- Performance scales with problem size
- Always measure: small arrays may be faster serially

#### Lab 3 (Prime Numbers)
- **Algorithm choice is crucial** - Sieve beats naive checking
- Load balancing matters for irregular workloads
- Dynamic scheduling helps with variable computation times
- Memory vs. computation trade-offs are important

### 🚀 Best Practices Summary

1. **Start Serial**: Profile serial code first
2. **Identify Hotspots**: Parallelize only critical sections
3. **Choose Right Algorithm**: Parallel-friendly algorithms matter more than just adding pragmas
4. **Measure Everything**: Assumptions about performance are often wrong
5. **Scale Gradually**: Test with increasing thread counts
6. **Verify Correctness**: Parallel bugs are hard to debug
7. **Document Decisions**: Explain why you chose specific clauses/strategies

### 💡 Real-World Applications

These labs demonstrate principles applicable to:
- **Scientific Computing**: Large-scale simulations, numerical analysis
- **Data Analytics**: Processing large datasets, statistical computations
- **Image Processing**: Parallel pixel operations, filters
- **Machine Learning**: Training parallelization, batch processing
- **Bioinformatics**: Sequence analysis, genome processing

### 📚 Further Learning

To deepen your OpenMP knowledge:
1. Explore advanced constructs: `task`, `taskloop`, `simd`
2. Study NUMA-aware programming
3. Learn about nested parallelism
4. Investigate GPU offloading with OpenMP
5. Profile with tools like Intel VTune, perf, or gprof

---

## 📝 Author Notes

These labs were designed to provide hands-on experience with OpenMP fundamentals through practical, measurable experiments. Each lab builds understanding progressively:
- Lab 1: Understanding the basics
- Lab 2: Performance comparison and measurement
- Lab 3: Real-world algorithmic challenges

The code is heavily commented and includes verification checks to ensure correctness while measuring performance.

---

## 🔧 Troubleshooting

**Problem**: OpenMP not found
```bash
# Install GCC with OpenMP support
sudo apt-get install gcc libomp-dev  # Ubuntu/Debian
```

**Problem**: Slow performance
- Check system load (other processes competing)
- Verify thread count: `echo $OMP_NUM_THREADS`
- Ensure power management isn't limiting CPU frequency

**Problem**: Different results between runs
- This is normal for atomic/critical tests (thread scheduling varies)
- Results should be consistent for reduction method

---

## 📄 License

This code is provided for educational purposes. Feel free to use, modify, and distribute with attribution.

---

**Happy Parallel Programming! 🚀**
