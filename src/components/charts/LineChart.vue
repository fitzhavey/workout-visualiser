<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'

interface DataPoint {
  date: Date
  value: number
}

const props = defineProps<{
  title: string
  data: DataPoint[]
  yAxisLabel?: string
  color?: string
  formatValue?: (value: number) => string
}>()

const chartRef = ref<HTMLDivElement | null>(null)
let chart: echarts.ECharts | null = null

const chartOptions = computed(() => {
  const dates = props.data.map(d => d.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))
  const values = props.data.map(d => d.value)
  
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
      formatter: (params: unknown) => {
        const p = (params as { name: string; value: number }[])[0]
        const formattedValue = props.formatValue ? props.formatValue(p.value) : p.value.toFixed(1)
        return `${p.name}<br/>${formattedValue}`
      },
      backgroundColor: 'rgba(30, 30, 30, 0.95)',
      borderColor: '#444',
      textStyle: { color: '#e0e0e0' },
    },
    grid: {
      left: '12%',
      right: '8%',
      bottom: '15%',
      top: '18%',
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLabel: {
        rotate: 45,
        fontSize: 10,
        color: '#999',
      },
      axisLine: { lineStyle: { color: '#444' } },
    },
    yAxis: {
      type: 'value',
      name: props.yAxisLabel || '',
      nameTextStyle: {
        fontSize: 10,
        color: '#999',
      },
      axisLabel: {
        fontSize: 10,
        color: '#999',
        formatter: (value: number) => {
          if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`
          if (value >= 1000) return `${(value / 1000).toFixed(0)}k`
          return value.toString()
        },
      },
      splitLine: { lineStyle: { color: '#333' } },
    },
    series: [
      {
        type: 'line',
        data: values,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: {
          color: props.color || '#4f9eff',
          width: 2,
        },
        itemStyle: {
          color: props.color || '#4f9eff',
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: (props.color || '#4f9eff') + '40' },
            { offset: 1, color: (props.color || '#4f9eff') + '05' },
          ]),
        },
      },
    ],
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
  chart?.setOption(newOptions)
})
</script>

<template>
  <div ref="chartRef" class="line-chart"></div>
</template>

<style scoped>
.line-chart {
  width: 100%;
  height: 250px;
}
</style>
