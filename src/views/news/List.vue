<template>
  <div class="news-list">
    <div class="page-header">
      <h2 class="page-title">新闻资讯</h2>
      <p class="page-subtitle">了解平台最新动态，获取实用购物技巧</p>
    </div>

    <div class="news-grid" v-loading="loading">
      <el-card class="news-card" v-for="news in newsList" :key="news.id" shadow="hover">
        <div class="news-item">
          <div class="news-image" @click="goToDetail(news.id)">
            <img :src="news.image" :alt="news.title">
            <div class="image-overlay">
              <i class="el-icon-view"></i>
            </div>
          </div>
          <div class="news-content">
            <div class="news-category">
              <el-tag :type="getCategoryType(news.category)" size="small">{{ news.category }}</el-tag>
            </div>
            <div class="news-title" @click="goToDetail(news.id)">{{ news.title }}</div>
            <div class="news-meta">
              <span class="meta-item">
                <i class="el-icon-user"></i>
                {{ news.author }}
              </span>
              <span class="meta-item">
                <i class="el-icon-time"></i>
                {{ news.publishTime }}
              </span>
              <span class="meta-item">
                <i class="el-icon-view"></i>
                {{ news.views }}
              </span>
            </div>
            <div class="news-remark">{{ news.remark }}</div>
            <div class="news-footer">
              <el-button type="text" @click="goToDetail(news.id)" class="read-more-btn">
                阅读全文
                <i class="el-icon-arrow-right"></i>
              </el-button>
              <span class="likes-count">
                <i class="el-icon-star-on"></i>
                {{ news.likes }}
              </span>
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script>
import newsApi from '@/api/news'

export default {
  name: 'NewsList',
  data() {
    return {
      newsList: [],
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
        const res = await newsApi.getAllNewsList()
        if (res.data.code === 0) {
          this.newsList = (res.data.data || [])
            .filter(item => Number(item.state) === 1)
            .map(item => ({
              id: item.id,
              title: item.name,
              remark: item.remark,
              image: this.getImageUrl(item.imgUrl),
              author: item.createName || '未知',
              publishTime: item.createTimeStr,
              views: item.numCount ?? item.viewCount ?? item.views ?? 0,
              likes: item.collectCount ?? item.likes ?? 0,
              category: '公告'
            }))
        }
      } catch (err) {
        console.error('加载新闻列表失败', err)
      } finally {
        this.loading = false
      }
    },

    getImageUrl(url) {
      if (!url) return ''
      if (url.startsWith('http')) return url
      return `${import.meta.env.VITE_ASSET_BASE_URL || ''}${url}`
    },

    goToDetail(id) {
      this.$router.push(`/news/${id}`)
    },
    getCategoryType(category) {
      const typeMap = {
        '公告': 'danger',
        '活动': 'warning',
        '技巧': 'success'
      }
      return typeMap[category] || 'info'
    }
  }
}
</script>

<style scoped>
.news-list {
  padding: 30px 0;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-title {
  margin: 0 0 12px 0;
  font-size: 36px;
  font-weight: 700;
  color: #1a1a2e;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-subtitle {
  margin: 0;
  font-size: 16px;
  color: #909399;
}

.news-grid {
  display: grid;
  gap: 24px;
}

.news-card {
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
  border: none;
}

.news-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 40px rgba(102, 126, 234, 0.2);
}

.news-item {
  display: flex;
  gap: 24px;
  padding: 8px;
}

.news-image {
  width: 300px;
  height: 200px;
  flex-shrink: 0;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
  cursor: pointer;
}

.news-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.news-card:hover .news-image img {
  transform: scale(1.08);
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.3) 0%, rgba(118, 75, 162, 0.3) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.news-image:hover .image-overlay {
  opacity: 1;
}

.image-overlay i {
  font-size: 32px;
  color: white;
}

.news-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 12px 0;
}

.news-category {
  margin-bottom: 12px;
}

.news-title {
  font-size: 22px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 12px;
  line-height: 1.4;
  cursor: pointer;
  transition: color 0.3s ease;
}

.news-title:hover {
  color: #667eea;
}

.news-meta {
  display: flex;
  gap: 20px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #909399;
}

.meta-item i {
  font-size: 14px;
  color: #c0c4cc;
}

.news-remark {
  font-size: 15px;
  color: #606266;
  line-height: 1.7;
  margin-bottom: 16px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.news-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.read-more-btn {
  padding: 0;
  font-size: 15px;
  font-weight: 500;
  color: #667eea;
  display: flex;
  align-items: center;
  gap: 4px;
}

.read-more-btn:hover {
  color: #764ba2;
}

.read-more-btn i {
  transition: transform 0.3s ease;
}

.read-more-btn:hover i {
  transform: translateX(4px);
}

.likes-count {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #909399;
}

.likes-count i {
  color: #f5576c;
}

@media (max-width: 900px) {
  .news-item {
    flex-direction: column;
  }

  .news-image {
    width: 100%;
    height: 220px;
  }
}
</style>
