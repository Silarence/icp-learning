// src/viz/chart.js
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

export class ErrorChart {
  constructor(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label: 'Error',
          data: [],
          borderColor: '#6C5CE7',
          backgroundColor: 'rgba(108, 92, 231, 0.1)',
          borderWidth: 2,
          pointRadius: 3,
          pointBackgroundColor: '#6C5CE7',
          fill: true,
          tension: 0.3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 300 },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => `Error: ${ctx.parsed.y.toFixed(5)}`
            }
          }
        },
        scales: {
          x: {
            title: { display: true, text: 'Iteration', color: '#8888aa' },
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: { color: '#8888aa' }
          },
          y: {
            title: { display: true, text: 'Error', color: '#8888aa' },
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: { color: '#8888aa' }
          }
        }
      }
    });
  }

  update(errorHistory) {
    this.chart.data.labels = errorHistory.map(h => h.iteration);
    this.chart.data.datasets[0].data = errorHistory.map(h => h.error);
    this.chart.update('none');
  }

  clear() {
    this.chart.data.labels = [];
    this.chart.data.datasets[0].data = [];
    this.chart.update('none');
  }

  dispose() {
    this.chart.destroy();
  }
}
