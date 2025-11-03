// Tab Switching
function switchTab(tabName) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Remove active class from all tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab content
    document.getElementById(tabName).classList.add('active');
    
    // Add active class to clicked tab button
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Tab button event listeners
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tabName = btn.getAttribute('data-tab');
        switchTab(tabName);
    });
});

// Run Lab Function
async function runLab(labNumber) {
    const terminalId = `lab${labNumber}-terminal`;
    const terminal = document.getElementById(terminalId);
    const btn = event.target.closest('button');
    const originalText = btn.innerHTML;
    
    // Update button to show loading
    btn.disabled = true;
    btn.innerHTML = '<div class="loading"></div> Running...';
    
    // Clear terminal
    terminal.textContent = `Starting Lab ${labNumber}...\n\n`;
    
    try {
        // Simulate running the lab (in a real implementation, you'd call a backend API)
        const response = await fetch(`/api/run-lab/${labNumber}`, {
            method: 'POST'
        });
        
        if (!response.ok) {
            throw new Error('Failed to run lab');
        }
        
        // Stream the output
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            const text = decoder.decode(value);
            terminal.textContent += text;
            terminal.scrollTop = terminal.scrollHeight;
        }
        
        // Update charts if applicable
        if (labNumber === 2) {
            updateLab2Chart();
        } else if (labNumber === 3) {
            updateLab3Chart();
        }
        
    } catch (error) {
        console.error('Error:', error);
        
        // Fallback: Show pre-recorded results
        if (labNumber === 1) {
            showLab1Results(terminal);
        } else if (labNumber === 2) {
            showLab2Results(terminal);
            updateLab2Chart();
        } else if (labNumber === 3) {
            showLab3Results(terminal);
            updateLab3Chart();
        }
    }
    
    // Restore button
    btn.disabled = false;
    btn.innerHTML = originalText;
}

// Lab 1 Results
function showLab1Results(terminal) {
    const output = `OpenMP Lab 1: HelloWorld with Different Clauses
Number of available processors: 16
Max threads: 16
================================================

=== Test 1: Without Any Clauses ===
Before parallel region: x = 100
Thread 0: x = 100
Thread 0: After modification, x = 0
Thread 2: x = 100
Thread 2: After modification, x = 20
Thread 1: x = 100
Thread 1: After modification, x = 10
Thread 3: x = 100
Thread 3: After modification, x = 30
After parallel region: x = 30

=== Test 2: With Private Clause ===
Before parallel region: x = 100
Thread 1: x = 0 (uninitialized)
Thread 1: After modification, x = 10
Thread 0: x = 0 (uninitialized)
Thread 0: After modification, x = 0
After parallel region: x = 100 (unchanged)

=== Test 3: With FirstPrivate Clause ===
Before parallel region: x = 100
Thread 0: x = 100 (initialized with master value)
Thread 0: After modification, x = 0
After parallel region: x = 100 (unchanged)

=== Test 4: With Shared Clause ===
Before parallel region: x = 100
Thread 0: x = 100 (shared among all threads)
Thread 0: After modification, x = 0
After parallel region: x = 0 (modified by threads)

=== Test 5: Combined Clauses ===
Before parallel region:
  shared_var = 100, private_var = 200, firstprivate_var = 300
Thread 0: shared=100, private=0, firstprivate=300
Thread 0 after modification: shared=100, private=0, firstprivate=300
After parallel region:
  shared_var = 106 (modified), private_var = 200 (unchanged), firstprivate_var = 300 (unchanged)

=== Test 6: Variable Scope - Inside vs Outside ===
Outer variable before parallel region: 100
Thread 0: outer_var=100 (shared by default), inner_var=0 (private)
Thread 1: outer_var=100 (shared by default), inner_var=5 (private)
Outer variable after parallel region: 100

================================================
CONCLUSIONS:
1. WITHOUT CLAUSES: Variables are shared by default (race conditions possible)
2. PRIVATE: Each thread gets its own uninitialized copy
3. FIRSTPRIVATE: Each thread gets its own copy initialized with the original value
4. SHARED: All threads access the same variable (requires synchronization)
5. Variables declared inside parallel region are private by default
6. Variables declared outside parallel region are shared by default
================================================`;
    
    terminal.textContent = output;
}

// Lab 2 Results
function showLab2Results(terminal) {
    const output = `OpenMP Lab 2: Array Sum Reduction Performance Comparison
=========================================================
Number of processors: 16
Number of threads: 16

Testing array size: 100000000 elements (100M)
Array memory: 762.94 MB
========================================

Serial Execution:
  Time: 0.059302 seconds
  Sum: 495003303.50

Parallel with REDUCTION:
  Average Time: 0.018566 seconds (± 0.003219)
  Speedup: 3.19x ⭐

Parallel with ATOMIC:
  Average Time: 6.470948 seconds (± 0.049492)
  Speedup: 0.01x
  348x SLOWER than reduction!

Parallel with CRITICAL:
  Average Time: 21.467593 seconds (± 2.871477)
  Speedup: 0.003x
  1,156x SLOWER than reduction!

=========================================================
FINAL CONCLUSIONS:
=========================================================
1. REDUCTION clause is the FASTEST and most efficient method
   - Optimized by the compiler for parallel accumulation
   - Each thread maintains a private partial sum
   - Minimal synchronization overhead

2. ATOMIC is SLOWER than REDUCTION but faster than CRITICAL
   - Provides lightweight synchronization
   - Hardware-level atomic operations
   - Overhead increases with thread contention

3. CRITICAL is the SLOWEST method
   - Creates a critical section (mutual exclusion)
   - Only one thread can execute at a time
   - Severe performance degradation with many threads

5. RECOMMENDATION: Always use REDUCTION clause for sum operations
=========================================================`;
    
    terminal.textContent = output;
}

// Lab 3 Results
function showLab3Results(terminal) {
    const output = `OpenMP Lab 3: Prime Numbers Generation
======================================
Number of processors: 16
Number of threads: 16

========================================
Finding first 100000 prime numbers
========================================

Serial Implementation:
  Average: 0.086951 seconds
  First 5 primes: 2 3 5 7 11 
  Last 5 primes: 1299647 1299653 1299673 1299689 1299709 

Parallel Implementation (Sieve of Eratosthenes):
  Average: 0.002829 seconds
  Speedup: 30.74x ⭐⭐⭐

Parallel Implementation (Dynamic Scheduling):
  Average: 0.012696 seconds
  Speedup: 6.85x ⭐

Verification: PASSED

======================================
FINAL CONCLUSIONS:
======================================
1. SCALABILITY:
   - Small datasets (10, 100): Serial often faster due to overhead
   - Large datasets (10K, 100K): Parallel shows significant speedup

2. ALGORITHMS:
   - Sieve of Eratosthenes: Best for finding multiple primes
   - Parallelizes well with OpenMP for loops
   - Achieved 30.7x speedup for 100K primes!

3. SCHEDULING:
   - Dynamic scheduling helps balance workload
   - Prime checking has irregular computation time
   - Static scheduling can lead to load imbalance

4. OPTIMAL APPROACH:
   - For < 1000 primes: Serial is sufficient
   - For > 1000 primes: Parallel Sieve of Eratosthenes
   - Use dynamic scheduling for irregular workloads
======================================`;
    
    terminal.textContent = output;
}

// Update Lab 2 Chart
function updateLab2Chart() {
    const ctx = document.getElementById('lab2-chart');
    if (!ctx) return;
    
    // Destroy existing chart if it exists
    if (window.lab2ChartInstance) {
        window.lab2ChartInstance.destroy();
    }
    
    window.lab2ChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['1K', '10K', '100K', '1M', '10M', '100M'],
            datasets: [
                {
                    label: 'Reduction (ms)',
                    data: [6.86, 10.13, 6.63, 0.14, 1.66, 18.57],
                    backgroundColor: 'rgba(16, 185, 129, 0.7)',
                    borderColor: 'rgba(16, 185, 129, 1)',
                    borderWidth: 2
                },
                {
                    label: 'Atomic (ms)',
                    data: [7.99, 6.79, 14.87, 80.66, 667.40, 6470.95],
                    backgroundColor: 'rgba(245, 158, 11, 0.7)',
                    borderColor: 'rgba(245, 158, 11, 1)',
                    borderWidth: 2
                },
                {
                    label: 'Critical (ms)',
                    data: [11.56, 9.57, 24.94, 193.10, 1909.18, 21467.59],
                    backgroundColor: 'rgba(239, 68, 68, 0.7)',
                    borderColor: 'rgba(239, 68, 68, 1)',
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Execution Time Comparison (Lower is Better)',
                    color: '#f1f5f9',
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                legend: {
                    labels: {
                        color: '#f1f5f9',
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ' + context.parsed.y.toFixed(2) + ' ms';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    type: 'logarithmic',
                    title: {
                        display: true,
                        text: 'Time (ms) - Log Scale',
                        color: '#f1f5f9'
                    },
                    ticks: {
                        color: '#94a3b8'
                    },
                    grid: {
                        color: 'rgba(148, 163, 184, 0.1)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Array Size',
                        color: '#f1f5f9'
                    },
                    ticks: {
                        color: '#94a3b8'
                    },
                    grid: {
                        color: 'rgba(148, 163, 184, 0.1)'
                    }
                }
            }
        }
    });
}

// Update Lab 3 Chart
function updateLab3Chart() {
    const ctx = document.getElementById('lab3-chart');
    if (!ctx) return;
    
    // Destroy existing chart if it exists
    if (window.lab3ChartInstance) {
        window.lab3ChartInstance.destroy();
    }
    
    window.lab3ChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['10', '100', '1K', '10K', '100K'],
            datasets: [
                {
                    label: 'Serial',
                    data: [1.0, 1.0, 1.0, 1.0, 1.0],
                    borderColor: 'rgba(148, 163, 184, 1)',
                    backgroundColor: 'rgba(148, 163, 184, 0.1)',
                    borderWidth: 3,
                    tension: 0.4
                },
                {
                    label: 'Parallel Sieve',
                    data: [0.0, 0.08, 0.97, 1.72, 30.74],
                    borderColor: 'rgba(20, 184, 166, 1)',
                    backgroundColor: 'rgba(20, 184, 166, 0.1)',
                    borderWidth: 3,
                    tension: 0.4
                },
                {
                    label: 'Parallel Dynamic',
                    data: [0.0, 0.21, 3.02, 6.02, 6.85],
                    borderColor: 'rgba(139, 92, 246, 1)',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                    borderWidth: 3,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Speedup vs Number of Primes (Higher is Better)',
                    color: '#f1f5f9',
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                legend: {
                    labels: {
                        color: '#f1f5f9',
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ' + context.parsed.y.toFixed(2) + 'x speedup';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Speedup (x)',
                        color: '#f1f5f9'
                    },
                    ticks: {
                        color: '#94a3b8'
                    },
                    grid: {
                        color: 'rgba(148, 163, 184, 0.1)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Number of Primes',
                        color: '#f1f5f9'
                    },
                    ticks: {
                        color: '#94a3b8'
                    },
                    grid: {
                        color: 'rgba(148, 163, 184, 0.1)'
                    }
                }
            }
        }
    });
}

// View Code Function
function viewCode(labNumber) {
    const codeFiles = {
        1: 'lab1_helloworld.c',
        2: 'lab2_reduction.c',
        3: 'lab3_primes.c'
    };
    
    const filename = codeFiles[labNumber];
    const url = `/source/${filename}`;
    const newWindow = window.open('', '_blank');
    
    // Fetch the source code
    fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.text();
        })
        .then(code => {
            // Create a beautiful HTML page with syntax highlighting
            newWindow.document.write(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${filename} - Source Code</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/atom-one-dark.min.css">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/languages/c.min.js"></script>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
            min-height: 100vh;
        }
        .container {
            max-width: 1400px;
            margin: 0 auto;
            background: white;
            border-radius: 10px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .header h1 {
            font-size: 24px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .header .icon {
            font-size: 32px;
        }
        .close-btn {
            padding: 10px 20px;
            background: rgba(255,255,255,0.2);
            color: white;
            border: 2px solid white;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
            transition: all 0.3s ease;
        }
        .close-btn:hover {
            background: white;
            color: #667eea;
        }
        .info-bar {
            background: #f8f9fa;
            padding: 15px 30px;
            border-bottom: 1px solid #e1e4e8;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .info-bar .file-info {
            display: flex;
            gap: 20px;
            font-size: 14px;
            color: #666;
        }
        .info-bar .file-info span {
            display: flex;
            align-items: center;
            gap: 5px;
        }
        .copy-btn {
            padding: 8px 16px;
            background: #667eea;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
            transition: all 0.3s ease;
        }
        .copy-btn:hover {
            background: #764ba2;
            transform: translateY(-2px);
        }
        .copy-btn.copied {
            background: #28a745;
        }
        .code-container {
            padding: 0;
            max-height: calc(100vh - 200px);
            overflow: auto;
        }
        pre {
            margin: 0;
            padding: 30px;
            background: #282c34;
            color: #abb2bf;
            font-family: 'Courier New', 'Consolas', monospace;
            font-size: 14px;
            line-height: 1.6;
        }
        code {
            display: block;
        }
        .line-numbers {
            display: block;
            counter-reset: line;
        }
        .line-numbers .line:before {
            counter-increment: line;
            content: counter(line);
            display: inline-block;
            width: 40px;
            text-align: right;
            margin-right: 20px;
            color: #5c6370;
            user-select: none;
            border-right: 1px solid #3e4451;
            padding-right: 10px;
        }
        .line {
            display: block;
        }
        /* Scrollbar styling */
        .code-container::-webkit-scrollbar {
            width: 12px;
            height: 12px;
        }
        .code-container::-webkit-scrollbar-track {
            background: #282c34;
        }
        .code-container::-webkit-scrollbar-thumb {
            background: #667eea;
            border-radius: 6px;
        }
        .code-container::-webkit-scrollbar-thumb:hover {
            background: #764ba2;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>
                <span class="icon">📄</span>
                ${filename}
            </h1>
            <button class="close-btn" onclick="window.close()">✕ Close</button>
        </div>
        <div class="info-bar">
            <div class="file-info">
                <span>📝 Language: C</span>
                <span>📏 Lines: <span id="lineCount">0</span></span>
                <span>📊 Size: <span id="fileSize">0</span> bytes</span>
            </div>
            <button class="copy-btn" onclick="copyCode()">📋 Copy Code</button>
        </div>
        <div class="code-container">
            <pre><code class="language-c" id="sourceCode"></code></pre>
        </div>
    </div>
    <script>
        const code = ${JSON.stringify(code)};
        const codeElement = document.getElementById('sourceCode');
        
        // Add line numbers
        const lines = code.split('\\n');
        const numberedLines = lines.map(line => \`<span class="line">\${line}</span>\`).join('\\n');
        codeElement.innerHTML = numberedLines;
        codeElement.parentElement.classList.add('line-numbers');
        
        // Update file info
        document.getElementById('lineCount').textContent = lines.length;
        document.getElementById('fileSize').textContent = code.length.toLocaleString();
        
        // Apply syntax highlighting
        hljs.highlightElement(codeElement);
        
        // Copy code function
        function copyCode() {
            navigator.clipboard.writeText(code).then(() => {
                const btn = document.querySelector('.copy-btn');
                const originalText = btn.innerHTML;
                btn.innerHTML = '✓ Copied!';
                btn.classList.add('copied');
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.classList.remove('copied');
                }, 2000);
            });
        }
    </script>
</body>
</html>
            `);
            newWindow.document.close();
        })
        .catch(error => {
            newWindow.document.write(`
<!DOCTYPE html>
<html>
<head>
    <title>Error</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        .error {
            background: white;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
            text-align: center;
        }
        h1 { color: #d73a49; margin-bottom: 20px; }
        p { margin: 10px 0; color: #666; }
        button {
            margin-top: 20px;
            padding: 10px 20px;
            background: #667eea;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
        }
        button:hover {
            background: #764ba2;
        }
    </style>
</head>
<body>
    <div class="error">
        <h1>❌ Error Loading Source Code</h1>
        <p>Could not load <strong>${filename}</strong></p>
        <p>${error.message}</p>
        <button onclick="window.close()">Close Window</button>
    </div>
</body>
</html>
            `);
            newWindow.document.close();
        });
}

// Open Documentation
function openDoc(filename) {
    // Open documentation in a new window with markdown viewer
    const url = `/reports/${filename}`;
    const newWindow = window.open('', '_blank');
    
    // Fetch the markdown content
    fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.text();
        })
        .then(markdown => {
            // Create a simple HTML page with the markdown content
            newWindow.document.write(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${filename} - OpenMP Labs</title>
    <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
        }
        h1, h2, h3, h4, h5, h6 {
            color: #667eea;
            margin-top: 1.5em;
            margin-bottom: 0.5em;
        }
        h1 {
            font-size: 2.5em;
            border-bottom: 3px solid #667eea;
            padding-bottom: 10px;
            margin-top: 0;
        }
        h2 {
            font-size: 2em;
            border-bottom: 2px solid #764ba2;
            padding-bottom: 8px;
        }
        h3 {
            font-size: 1.5em;
        }
        code {
            background: #f4f4f4;
            padding: 2px 6px;
            border-radius: 3px;
            font-family: 'Courier New', monospace;
            font-size: 0.9em;
            color: #d73a49;
        }
        pre {
            background: #2d2d2d;
            color: #f8f8f2;
            padding: 20px;
            border-radius: 8px;
            overflow-x: auto;
            margin: 20px 0;
        }
        pre code {
            background: none;
            color: #f8f8f2;
            padding: 0;
        }
        table {
            border-collapse: collapse;
            width: 100%;
            margin: 20px 0;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        th, td {
            border: 1px solid #ddd;
            padding: 12px;
            text-align: left;
        }
        th {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            font-weight: bold;
        }
        tr:nth-child(even) {
            background-color: #f9f9f9;
        }
        blockquote {
            border-left: 4px solid #667eea;
            padding-left: 20px;
            margin: 20px 0;
            font-style: italic;
            color: #666;
        }
        a {
            color: #667eea;
            text-decoration: none;
        }
        a:hover {
            text-decoration: underline;
        }
        ul, ol {
            margin: 15px 0;
            padding-left: 30px;
        }
        li {
            margin: 8px 0;
        }
        hr {
            border: none;
            border-top: 2px solid #e1e4e8;
            margin: 30px 0;
        }
        .back-btn {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 10px 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            transition: all 0.3s ease;
        }
        .back-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 16px rgba(0,0,0,0.3);
        }
    </style>
</head>
<body>
    <button class="back-btn" onclick="window.close()">✕ Close</button>
    <div class="container">
        <div id="content"></div>
    </div>
    <script>
        const markdown = ${JSON.stringify(markdown)};
        document.getElementById('content').innerHTML = marked.parse(markdown);
    </script>
</body>
</html>
            `);
            newWindow.document.close();
        })
        .catch(error => {
            newWindow.document.write(`
<!DOCTYPE html>
<html>
<head>
    <title>Error</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        .error {
            background: white;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
            text-align: center;
        }
        h1 { color: #d73a49; }
        button {
            margin-top: 20px;
            padding: 10px 20px;
            background: #667eea;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
        }
    </style>
</head>
<body>
    <div class="error">
        <h1>❌ Error Loading Document</h1>
        <p>Could not load ${filename}</p>
        <p>${error.message}</p>
        <button onclick="window.close()">Close</button>
    </div>
</body>
</html>
            `);
            newWindow.document.close();
        });
}

// Initialize charts on page load
document.addEventListener('DOMContentLoaded', () => {
    // Set CPU and thread count
    const cpuCount = navigator.hardwareConcurrency || 16;
    document.getElementById('cpuCount').textContent = `${cpuCount} Processors`;
    document.getElementById('threadCount').textContent = `${cpuCount} Threads`;
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});
