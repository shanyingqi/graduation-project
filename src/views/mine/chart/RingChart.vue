<template>
  <div class="chart-page">
    <div class="page-header">
      <h2 class="page-title">订单状态分布</h2>
      <div class="date-picker-wrapper">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="yyyy-MM-dd"
          @change="handleDateRangeChange"
        ></el-date-picker>
        <el-button type="primary" @click="handleQuery">查询</el-button>
      </div>
    </div>
    <div class="chart-card">
      <div ref="chart" class="chart-container"></div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import dashboardApi from '@/api/dashboard'

export default {
  name: 'RingChart',
  data() {
    return {
      chart: null,
      chartData: [],
      dateRange: []
    }
  },
  mounted() {
    this.initDateRange()
    this.$nextTick(() => {
      this.initChart()
      this.loadData()
    })
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    if (this.chart) this.chart.dispose()
    window.removeEventListener('resize', this.handleResize)
  },
  methods: {
    initDateRange() {
      const end = new Date()
      const start = new Date()
      start.setDate(start.getDate() - 13)
      this.dateRange = [
        start.toISOString().split('T')[0],
        end.toISOString().split('T')[0]
      ]
    },

    getQueryParams() {
      const params = {}
      if (this.dateRange && this.dateRange.length === 2) {
        params.startDate = this.dateRange[0]
        params.endDate = this.dateRange[1]
      }
      return params
    },

    handleDateRangeChange() {
      if (this.dateRange && this.dateRange.length === 2) {
        this.loadData(this.getQueryParams())
      }
    },

    handleQuery() {
      this.loadData(this.getQueryParams())
    },

    // 颜色池，前端为后台数据自动补充颜色
    PIE_COLORS: [
      '#f093fb', '#4facfe', '#667eea', '#00f2fe', '#f5576c',
      '#43e97b', '#fa709a', '#fee140', '#a18cd1', '#fbc2eb',
      '#84fab0', '#fccb90', '#e0c3fc', '#d4fc79', '#764ba2'
    ],

    // 为后台返回的数据自动补充颜色
    enrichDataWithColor(data) {
      if (!Array.isArray(data)) return data
      return data.map((item, index) => {
        if (item.itemStyle && item.itemStyle.color) return item
        return {
          ...item,
          itemStyle: {
            ...item.itemStyle,
            color: this.PIE_COLORS[index % this.PIE_COLORS.length]
          }
        }
      })
    },

    getDefaultData() {
      return [
        { value: 335, name: '待付款' },
        { value: 310, name: '待发货' },
        { value: 234, name: '运输中' },
        { value: 135, name: '已完成' },
        { value: 148, name: '已取消' }
      ]
    },

    loadData(params = {}) {
      dashboardApi.getOrderStatusDistribution(params)
        .then(res => {
          if (res.data.code === 0) {
            const rawData = res.data.data || this.getDefaultData()
            this.chartData = this.enrichDataWithColor(rawData)
            this.updateChart()
          }
        })
        .catch(err => {
          if (err.isAuthError) return
          console.error('获取订单状态分布失败', err)
          this.chartData = this.enrichDataWithColor(this.getDefaultData())
          this.updateChart()
        })
    },

    updateChart() {
      if (!this.chart) return
      this.chart.setOption({
        series: [{ data: this.chartData }]
      })
    },

    initChart() {
      this.chart = echarts.init(this.$refs.chart)
      const defaultData = this.enrichDataWithColor(this.getDefaultData())
      this.chart.setOption({
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          left: 'left',
          textStyle: { color: '#606266' }
        },
        series: [{
          name: '订单状态',
          type: 'pie',
          radius: ['50%', '70%'],
          center: ['60%', '50%'],
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2
          },
          label: {
            show: true,
            formatter: '{b}: {d}%'
          },
          data: defaultData
        }]
      })
    },

    handleResize() {
      if (this.chart) this.chart.resize()
    }
  }
}
</script>

<style scoped>
.chart-page {
  padding: 30px;
}

.page-header {
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #1a1a2e;
  position: relative;
  padding-left: 16px;
}

.page-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 24px;
  background: linear-gradient(180deg, #667eea 0%, #764ba2 100%);
  border-radius: 2px;
}

.date-picker-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chart-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
}

.chart-container {
  width: 100%;
  height: 400px;
}
</style>
