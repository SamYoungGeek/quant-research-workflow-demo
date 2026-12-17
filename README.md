# Research Workflow Demo: Agent Tool + Local RAG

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


## Call from an agent

Import `tool` (the tool descriptor and input schema) and `callTool(args)` from `src/agent.mjs`. A host agent can call the same bounded interface to retrieve public evidence or run the synthetic evaluation.

```sh
node src/agent.mjs --schema
echo '{"action":"ask","question":"How does the holdout split prevent leakage?"}' | node src/agent.mjs
echo '{"action":"evaluate_demo"}' | node src/agent.mjs
```

Local retrieval ranks entries from [the evidence corpus](docs/evidence.json) by keyword overlap. The answer is assembled from retrieved excerpts; references such as `PUBLIC-SPLIT-v1` are stable IDs. Unmatched or explicitly private requests return `no_evidence`, with no citations. The tool accepts no paths, URLs, or external records. This is a deterministic, extractive RAG example; it does not run a model, an embedding service, or a vector database.

流程：Agent 提问或调用评估 → 校验 JSON 入参 → 检索本地公开证据 → 返回带引用的答案或拒答。全部指标仅用于说明合成示例，不代表真实绩效。

## 可复核的评估结果

下表只报告公开合成数据和测试结果，**不是彤天基金的回测或实盘绩效，也不代表投资收益**。

| 测试项 | 结果 | 口径 |
| --- | --- | --- |
| 数据划分 | 训练 15 条、留出 5 条 | 按日期排序，固定时点切分；留出样本不进入基线拟合 |
| 留出误差 | MAE = 2 个合成单位 | 训练均值 43 作为固定基线，仅在 5 条留出样本上计算绝对误差 |
| 自动化测试 | 6 / 6 | 三项检查数据和切分，三项检查 Agent 接口、证据引用及无证据拒答，并非检索准确率指标 |

复核：运行 `node --test`，数字评估运行 `node src/workflow.mjs`；Agent 使用 `evaluate_demo` 会返回同一结果及口径引用。公开仓不含内部因子、策略、真实样本、参数、账户净值或实盘损益。
