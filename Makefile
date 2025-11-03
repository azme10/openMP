# Makefile for OpenMP Labs
# Compilation settings for all three labs

CC = gcc
CFLAGS = -fopenmp -O3 -Wall
LDFLAGS = -lm
TARGETS = lab1_helloworld lab2_reduction lab3_primes

.PHONY: all clean run run1 run2 run3

all: $(TARGETS)

lab1_helloworld: lab1_helloworld.c
	$(CC) $(CFLAGS) -o $@ $< $(LDFLAGS)

lab2_reduction: lab2_reduction.c
	$(CC) $(CFLAGS) -o $@ $< $(LDFLAGS)

lab3_primes: lab3_primes.c
	$(CC) $(CFLAGS) -o $@ $< $(LDFLAGS)

run1: lab1_helloworld
	@echo "========================================="
	@echo "Running Lab 1: HelloWorld with Clauses"
	@echo "========================================="
	./lab1_helloworld

run2: lab2_reduction
	@echo "========================================="
	@echo "Running Lab 2: Reduction Performance"
	@echo "========================================="
	./lab2_reduction

run3: lab3_primes
	@echo "========================================="
	@echo "Running Lab 3: Prime Numbers"
	@echo "========================================="
	./lab3_primes

run: all
	@echo ""
	@make run1
	@echo ""
	@make run2
	@echo ""
	@make run3

clean:
	rm -f $(TARGETS) *.o
