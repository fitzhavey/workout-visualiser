<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'

interface SeriesData {
  name: string
  data: { date: Date; value: number }[]
  color?: string
}

const props = defineProps<{
  title: string
  series: SeriesData[]
  yAxisLabel?: string
  formatValue?: (value: number) => string
}>()

const chartRef = ref<HTMLDivElement | null>(null)
let chart: echarts.ECharts | null = null

const COLORS = [
  '#4f9eff', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444',
  '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#6366f1'
]

const chartOptions = computed(() => {
  // Get all unique dates
  const allDates = new Set<string>()
  props.series.forEach(s => {
    s.data.forEach(d => {
      allDates.add(d.date.toISOString().split('T')[0])
    })
  })
  const sortedDates = Array.from(allDates).sort()
  const dateLabels = sortedDates.map(d => {
    const date = new Date(d)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  })

  // Build series
  const echartsSeries = props.series.map((s, idx) => {
    // Map data to dates
    const dataMap = new Map<string, number>()
    s.data.forEach(d => {
      const dateKey = d.date.toISOString().split('T')[0]
      dataMap.set(dateKey, d.value)
    })

    const values = sortedDates.map(d => dataMap.get(d) ?? null)

    return {
      name: s.name,
      type: 'line',
      data: values,
      smooth: true,
      symbol: 'circle',
      symbolSize: 5,
      connectNulls: true,
      lineStyle: {
        color: s.color || COLORS[idx % COLORS.length],
        width: 2,
      },
      itemStyle: {
        color: s.color || COLORS[idx % COLORS.length],
      },
    }
  })

  return {
    title: {
      text: props.title,
      left: 'center',
      textStyle: {
        fontSize: 14,
        fontWeight: 500,
        color: '#e0e0e0',
      },
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(30, 30, 30, 0.95)',
      borderColor: '#444',
      textStyle: { color: '#e0e0e0' },
      formatter: (params: unknown) => {
        const p = params as { seriesName: string; value: number; axisValue: string }[]
        let html = `<div style="font-weight:500">${p[0]?.axisValue}</div>`
        for (const item of p) {
          if (item.value !== null && item.value !== undefined) {
            const formatted = props.formatValue ? props.formatValue(item.value) : item.value.toFixed(1)
            html += `<div>${item.seriesName}: ${formatted}</div>`
          }
        }
        return html
      },
    },
    legend: {
      bottom: 0,
      textStyle: { color: '#999', fontSize: 10 },
      itemWidth: 15,
      itemHeight: 10,
    },
    grid: {
      left: '12%',
      right: '5%',
      bottom: '18%',
      top: '15%',
    },
    xAxis: {
      type: 'category',
      data: dateLabels,
      axisLabel: {
        rotate: 45,
        fontSize: 9,
        color: '#999',
      },
      axisLine: { lineStyle: { color: '#444' } },
    },
    yAxis: {
      type: 'value',
      name: props.yAxisLabel || '',
      nameTextStyle: { fontSize: 10, color: '#999' },
      axisLabel: {
        fontSize: 10,
        color: '#999',
        formatter: (value: number) => {
          if (value >= 1000) return `${(value / 1000).toFixed(0)}k`
          return value.toString()
        },
      },
      splitLine: { lineStyle: { color: '#333' } },
    },
    series: echartsSeries,
  }
})

function initChart() {
  if (!chartRef.value) return
  chart = echarts.init(chartRef.value, 'dark')
  chart.setOption(chartOptions.value)
}

function resizeChart() {
  chart?.resize()
}

onMounted(() => {
  initChart()
  window.addEventListener('resize', resizeChart)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeChart)
  chart?.dispose()
})

watch(chartOptions, (newOptions) => {
  chart?.setOption(newOptions, true)
})
</script>

<template>
  <div ref="chartRef" class="comparison-chart"></div>
</template>

<style scoped>
.comparison-chart {
  width: 100%;
  height: 300px;
}
</style>
