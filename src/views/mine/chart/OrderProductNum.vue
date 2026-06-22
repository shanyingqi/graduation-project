<template>
  <div class="chart-page">
    <div class="page-header">
      <h2 class="page-title">本店已售卖商品数量</h2>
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
import auth from "@/utils/auth";

export default {
  name: 'OrderProductNum',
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
      const userDO = auth.getUser()
      const userId = userDO ? userDO.userId : 0
      if (this.dateRange && this.dateRange.length === 2) {
        params.startDate = this.dateRange[0]
        params.endDate = this.dateRange[1]
        params.merchantId = userId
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

    getDefaultData() {
      return {
        months: ['1月', '2月', '3月', '4月', '5月', '6月'],
        values: [820, 932, 901, 934, 1290, 1330]
      }
    },

    loadData(params = {}) {
      dashboardApi.ajaxOrderProductNum(params)
        .then(res => {
          if (res.data.code === 0) {
            this.chartData.xAxis = res.data.xAxis
            this.chartData.series = res.data.series
            this.updateChart()
          }
        })
        .catch(err => {
          if (err.isAuthError) return
          console.error('获取月度交易额失败', err)
          this.chartData = this.getDefaultData()
          this.updateChart()
        })
    },

    updateChart() {
      if (!this.chart) return
      this.chart.setOption({
        xAxis: { data: this.chartData.xAxis || this.getDefaultData().categories },
        series: [{ data: this.chartData.series || this.getDefaultData().values }]
      })
    },

    initChart() {
      this.chart = echarts.init(this.$refs.chart)
      const defaultData = this.getDefaultData()
      this.chart.setOption({
        tooltip: {
          trigger: 'axis'
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: defaultData.months,
          axisLabel: { color: '#606266' }
        },
        yAxis: {
          type: 'value',
          axisLabel: { color: '#606266' }
        },
        series: [{
          name: '交易额',
          type: 'line',
          stack: 'Total',
          data: defaultData.values,
          smooth: true,
          lineStyle: {
            width: 3,
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: '#667eea' },
              { offset: 1, color: '#764ba2' }
            ])
          },
          itemStyle: { color: '#667eea' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(102, 126, 234, 0.3)' },
              { offset: 1, color: 'rgba(102, 126, 234, 0.05)' }
            ])
          }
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
