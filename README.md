# Research Workflow Demo

A small, independently written example of a reproducible data evaluation workflow. All observations are synthetic. This is not an official company project, a trading strategy, investment advice, or evidence of real-world performance.

## Run locally

Requires Node.js 20 or later. No dependencies, accounts, network calls, or external data are needed.

```sh
node src/workflow.mjs
node --test
```

## What it demonstrates

1. Generate a deterministic daily series of fictional lab measurements.
2. Reject malformed dates, duplicate observations, and nonfinite measurements.
3. Sort by date and split into chronologically ordered training and holdout sets.
4. Freeze a simple benchmark (the training mean), evaluate it on the holdout, and report sample sizes, date boundaries, and mean absolute error.

The single fixed split is illustrative, not a sufficient validation plan for a real system. The tests cover chronological isolation, data validation, and keeping held-out observations out of the benchmark.

## 说明

这个作品仅用合成数据演示数据质检、按时间划分训练集与留出集、固定基线及结果复现。未采用任何雇主的代码、数据、参数、指标、交易逻辑或内部资料。

