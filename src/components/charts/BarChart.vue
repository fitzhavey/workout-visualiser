<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'

interface DataItem {
  label: string
  value: number
}

const props = defineProps<{
  title: string
  data: DataItem[]
  yAxisLabel?: string
  color?: string
  horizontal?: boolean
  formatValue?: (value: number) => string
}>()

const chartRef = ref<HTMLDivElement | null>(null)
let chart: echarts.ECharts | null = null

const chartOptions = computed(() => {
  const labels = props.data.map(d => d.label)
  const values = props.data.map(d => d.value)
  
  const baseOptions = {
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
      axisPointer: { type: 'shadow' },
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
      left: props.horizontal ? '25%' : '12%',
      right: '8%',
      bottom: props.horizontal ? '10%' : '25%',
      top: '18%',
    },
  }
  
  if (props.horizontal) {
    return {
      ...baseOptions,
      xAxis: {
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
      yAxis: {
        type: 'category',
        data: labels,
        axisLabel: {
          fontSize: 10,
          color: '#999',
          width: 100,
          overflow: 'truncate',
        },
        axisLine: { lineStyle: { color: '#444' } },
      },
      series: [
        {
          type: 'bar',
          data: values,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: (props.color || '#4f9eff') + '80' },
              { offset: 1, color: props.color || '#4f9eff' },
            ]),
            borderRadius: [0, 4, 4, 0],
          },
        },
      ],
    }
  }
  
  return {
    ...baseOptions,
    xAxis: {
      type: 'category',
      data: labels,
      axisLabel: {
        rotate: 45,
        fontSize: 10,
        color: '#999',
        width: 80,
        overflow: 'truncate',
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
    series: [
      {
        type: 'bar',
        data: values,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: props.color || '#4f9eff' },
            { offset: 1, color: (props.color || '#4f9eff') + '80' },
          ]),
          borderRadius: [4, 4, 0, 0],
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
  chart?.setOption(newOptions, true)
})
</script>

<template>
  <div ref="chartRef" class="bar-chart"></div>
</template>

<style scoped>
.bar-chart {
  width: 100%;
  height: 250px;
}
</style>
