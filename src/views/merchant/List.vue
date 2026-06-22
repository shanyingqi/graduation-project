<template>
  <div class="merchant-list">
    <div class="page-header">
      <h2>商家列表</h2>
    </div>
    <el-row :gutter="20" v-loading="loading">
       <el-col :span="8" v-for="merchant in merchantList" :key="merchant.userId">
        <div class="merchant-card" @click="$router.push(`/merchants/${merchant.userId}`)">
          <div class="merchant-header">
            <el-avatar :size="80" :src="merchant.imgUrl"></el-avatar>
            <div class="merchant-basic">
              <h3 class="merchant-name">{{ merchant.name }}</h3>
              <p class="merchant-remark">{{ merchant.remark }}</p>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import memberApi from '@/api/members'

export default {
  name: 'MerchantList',
  data() {
    return {
      merchantList: [],
      loading: false
    }
  },
  created() {
    this.loadData()
  },
  methods: {
    async loadData() {
      this.loading = true
      try {
        const res = await memberApi.getAllUserList()
        if (res.data.code === 0) {
          this.merchantList = (res.data.data || []).map(item => ({
            userId: item.userId,
            name: item.username,
            remark: item.remark || '诚信商家',
            imgUrl: this.getImageUrl(item.imgUrl),
            successRate: 95,
            soldCount: 0
          }))
        }
      } catch (err) {
        console.error('加载加载商家列表失败', err)
      } finally {
        this.loading = false
      }
    },

    getImageUrl(url) {
      if (!url) return ''
      if (url.startsWith('http')) return url
      return `${import.meta.env.VITE_ASSET_BASE_URL || ''}${url}`
    }
  }
}
</script>

<style scoped>
.merchant-list {
  padding: 20px 0;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  margin: 0;
  font-size: 28px;
  color: #333;
}

.merchant-card {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
  margin-bottom: 20px;
}

.merchant-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.merchant-header {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  align-items: center;
}

.merchant-basic {
  flex: 1;
}

.merchant-name {
  font-size: 20px;
  color: #333;
  margin: 0 0 8px 0;
}

.merchant-remark {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.merchant-stats {
  display: flex;
  gap: 40px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #999;
}
</style>
