import axios from 'axios';
import Table from 'cli-table3';
import chalk from 'chalk';
import { Role } from '@ride-share/shared';

const API_GATEWAY = 'http://localhost:3000';
const CONCURRENCY = 50; // Requests per burst
const BURSTS = 4; // Number of bursts

interface BenchResult {
  latency: number;
  success: boolean;
}

async function runScenario(name: string, task: () => Promise<void>) {
  console.log(
    chalk.bold(`
🚀 Starting Scenario: ${name}`),
  );
  const results: BenchResult[] = [];
  const start = Date.now();

  for (let b = 0; b < BURSTS; b++) {
    const burstStart = Date.now();
    const burstPromises = Array.from({ length: CONCURRENCY }).map(async () => {
      const s = Date.now();
      try {
        await task();
        results.push({ latency: Date.now() - s, success: true });
      } catch (err) {
        results.push({ latency: Date.now() - s, success: false });
      }
    });

    await Promise.all(burstPromises);
    console.log(
      `[Burst ${b + 1}/${BURSTS}] Completed ${CONCURRENCY} requests in ${Date.now() - burstStart}ms`,
    );
  }

  const duration = Date.now() - start;
  report(name, results, duration);
}

function report(name: string, results: BenchResult[], totalTime: number) {
  const latencies = results
    .filter((r) => r.success)
    .map((r) => r.latency)
    .sort((a, b) => a - b);
  const successCount = results.filter((r) => r.success).length;
  const failureCount = results.length - successCount;

  const p50 = latencies[Math.floor(latencies.length * 0.5)] || 0;
  const p90 = latencies[Math.floor(latencies.length * 0.9)] || 0;
  const p99 = latencies[Math.floor(latencies.length * 0.99)] || 0;
  const rps = (results.length / (totalTime / 1000)).toFixed(2);

  const table = new Table({
    head: [chalk.cyan('Metric'), chalk.cyan('Value')],
    colWidths: [20, 30],
  });

  table.push(
    ['Requests', results.length],
    ['Successes', chalk.green(successCount)],
    ['Failures', failureCount > 0 ? chalk.red(failureCount) : 0],
    ['Throughput', `${rps} req/sec`],
    ['P50 Latency', `${p50}ms`],
    ['P90 Latency', `${p90}ms`],
    ['P99 Latency', `${p99}ms`],
    ['Total Time', `${totalTime}ms`],
  );

  console.log(
    chalk.yellow(`
📊 Benchmark Report: ${name}`),
  );
  console.log(table.toString());
}

// Scenarios
async function benchmarkAuth() {
  await runScenario('User Auth Flow', async () => {
    const id = Math.random().toString(36).substring(7);
    await axios.post(`${API_GATEWAY}/users/register`, {
      email: `bench-${id}@test.com`,
      password: 'password123',
      name: 'Benchmark User',
      role: Role.RIDER,
    });
  });
}

async function benchmarkPricing() {
  // First, we need a token for protected routes
  const loginRes = await axios
    .post(`${API_GATEWAY}/users/login`, {
      email: 'bench-master@test.com', // Assuming pre-registered for bench
      password: 'password123',
    })
    .catch(async () => {
      // Register if doesn't exist
      await axios.post(`${API_GATEWAY}/users/register`, {
        email: 'bench-master@test.com',
        password: 'password123',
        name: 'Master',
        role: Role.RIDER,
      });
      return axios.post(`${API_GATEWAY}/users/login`, {
        email: 'bench-master@test.com',
        password: 'password123',
      });
    });

  const token = loginRes.data.token;

  await runScenario('Dynamic Pricing Engine', async () => {
    await axios.get(
      `${API_GATEWAY}/pricing/calculate?distance=${Math.floor(Math.random() * 20) + 1}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
  });
}

const scenario = process.argv.find((a) => a.startsWith('--scenario='))?.split('=')[1];

async function main() {
  try {
    if (scenario === 'auth') await benchmarkAuth();
    else if (scenario === 'pricing') await benchmarkPricing();
    else {
      console.log(
        chalk.red('Please provide a valid scenario: --scenario=auth | --scenario=pricing'),
      );
    }
  } catch (err) {
    console.error(chalk.red('Benchmark failed:'), (err as Error).message);
  }
}

main();
