.PHONY: test check

test:
	node scripts/local-check.js unit

# Local only: includes the existing performance benchmark.
check:
	node scripts/local-check.js unit quality perf
