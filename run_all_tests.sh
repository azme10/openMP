#!/bin/bash
# Complete Test Runner for All OpenMP Labs

echo "=================================================="
echo "OpenMP Laboratory Experiments - Complete Test Suite"
echo "=================================================="
echo ""

# Check if OpenMP is available
if ! command -v gcc &> /dev/null; then
    echo "Error: GCC compiler not found!"
    exit 1
fi

echo "Checking OpenMP support..."
if gcc -fopenmp -xc - -o /dev/null <<< 'int main(){}' 2>/dev/null; then
    echo "✓ OpenMP support detected"
else
    echo "✗ OpenMP not supported"
    exit 1
fi

echo ""
echo "System Information:"
echo "  Processors: $(nproc)"
echo "  OpenMP Version: $(echo | gcc -fopenmp -dM -E - | grep OMP_VERSION | awk '{print $3}')"
echo ""

# Compile all programs
echo "=================================================="
echo "STEP 1: Compiling all programs"
echo "=================================================="
make clean
make all

if [ $? -ne 0 ]; then
    echo "Compilation failed!"
    exit 1
fi

echo ""
echo "✓ All programs compiled successfully"
echo ""

# Run Lab 1
echo "=================================================="
echo "STEP 2: Running Lab 1 - Variable Clauses"
echo "=================================================="
echo ""
./lab1_helloworld
echo ""
echo "✓ Lab 1 completed"
echo ""
read -p "Press Enter to continue to Lab 2..."

# Run Lab 2
echo ""
echo "=================================================="
echo "STEP 3: Running Lab 2 - Reduction Performance"
echo "=================================================="
echo ""
echo "Note: This may take several minutes..."
echo ""
./lab2_reduction 2>&1 | tee lab2_output.txt
echo ""
echo "✓ Lab 2 completed (output saved to lab2_output.txt)"
echo ""
read -p "Press Enter to continue to Lab 3..."

# Run Lab 3
echo ""
echo "=================================================="
echo "STEP 4: Running Lab 3 - Prime Numbers"
echo "=================================================="
echo ""
./lab3_primes 2>&1 | tee lab3_output.txt
echo ""
echo "✓ Lab 3 completed (output saved to lab3_output.txt)"
echo ""

# Summary
echo "=================================================="
echo "ALL LABS COMPLETED SUCCESSFULLY!"
echo "=================================================="
echo ""
echo "Results Summary:"
echo "  - Lab 1: Variable clauses demonstration"
echo "  - Lab 2: Reduction performance comparison"
echo "  - Lab 3: Prime numbers parallel algorithms"
echo ""
echo "Output Files:"
echo "  - lab2_output.txt: Detailed reduction performance"
echo "  - lab3_output.txt: Prime numbers results"
echo ""
echo "Documentation:"
echo "  - README.md: Comprehensive documentation"
echo "  - FINAL_REPORT.md: Complete analysis report"
echo "  - QUICK_REFERENCE.md: OpenMP quick reference"
echo ""
echo "=================================================="
