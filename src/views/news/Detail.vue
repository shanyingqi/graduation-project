<template>
  <div class="news-detail" v-loading="loading">
    <div class="detail-header" v-if="news">
      <div class="header-content">
        <el-button icon="el-icon-arrow-left" @click="$router.back()" class="back-btn">返回列表</el-button>
        <div class="breadcrumb">
          <span @click="$router.push('/home')">首页</span>
          <i class="el-icon-arrow-right"></i>
          <span @click="$router.push('/news')">新闻资讯</span>
          <i class="el-icon-arrow-right"></i>
          <span class="current">{{ news.title }}</span>
        </div>
      </div>
    </div>

    <div class="detail-container">
      <article class="article-content">
        <div class="article-header">
          <el-tag :type="getCategoryType(news.category)" size="medium" class="article-category">{{ news.category
          }}</el-tag>
          <h1 class="article-title">{{ news.title }}</h1>
          <div class="article-meta">
            <div class="meta-left">
              <span class="meta-item">
                <el-avatar :size="28" :src="authorAvatar"></el-avatar>
                <span class="author-name">{{ news.author }}</span>
              </span>
              <span class="meta-item">
                <i class="el-icon-time"></i>
                {{ news.publishTime }}
              </span>
            </div>
            <div class="meta-right">
              <span class="meta-item stat-item" @click="handleFavorite">
                <i :class="isFavorited ? 'el-icon-star-on' : 'el-icon-star-off'" class="like-icon"></i>
                <span>{{ displayLikes }}</span>
              </span>
              <span class="meta-item stat-item">
                <i class="el-icon-view"></i>
                <span>{{ news.views }}</span>
              </span>
              <span class="meta-item stat-item" @click="handleShare">
                <i class="el-icon-share"></i>
                <span>分享</span>
              </span>
            </div>
          </div>
        </div>

        <div class="article-image">
          <img :src="news.image" :alt="news.title">
        </div>

        <div class="article-summary">
          <i class="el-icon-chat-dot-round summary-icon"></i>
          <p>{{ news.remark }}</p>
        </div>

        <div class="article-body">
          <div class="content-text">
            <div v-html="$sanitizeHtml(news.content)"></div>
          </div>
        </div>

      </article>

      <div class="article-sidebar">
        <div class="sidebar-card author-card">
          <h3 class="sidebar-title">关于作者</h3>
          <div class="author-info">
            <el-avatar :size="64" :src="authorAvatar" class="author-avatar"></el-avatar>
            <div class="author-detail">
              <div class="author-name">{{ news.author }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import newsApi from '@/api/news'
import collectsApi from '@/api/collects'
import auth from '@/utils/auth'

export default {
  name: 'NewsDetail',
  data() {
    return {
      news: null,
      isFavorited: false,
      collectId: null,
      displayLikes: 0,
      authorAvatar: 'https://via.placeholder.com/100x100/667eea/ffffff?text=A',
      articleTags: ['二手交易', '购物指南', '平台公告'],
      relatedNews: [],
      loading: false
    }
  },
  computed: {
    contentParagraphs() {
      if (!this.news) return []
      return this.news.content.split('\n\n')
    }
  },
  created() {
    this.loadData()
  },
  methods: {
    async loadData() {
      const id = this.$route.params.id
      if (!id) return

      this.loading = true
      try {
        const res = await newsApi.getNewsById(id)
        if (res.data.code === 0) {
          const detail = res.data.data || {}
          const authorName = detail.createName || detail.author || '平台管理员'
          this.authorAvatar = this.getImageUrl(
            detail.createImgUrl || detail.authorAvatar || detail.avatar || detail.userAvatar
          ) || 'https://via.placeholder.com/100x100/667eea/ffffff?text=A'

          this.news = {
            id: detail.id,
            title: detail.name,
            remark: detail.remark,
            content: detail.content,
            image: this.getImageUrl(detail.imgUrl),
            author: authorName,
            publishTime: detail.createTimeStr,
            views: detail.numCount ?? detail.viewCount ?? detail.views ?? 0,
            likes: detail.collectCount ?? detail.likes ?? 0,
            category: '公告'
          }
          this.displayLikes = this.news.likes
          this.checkIsFavorited()
        }
      } catch (err) {
        if (err.isAuthError) return
        console.error('加载新闻详情失败', err)
        this.$message.error('加载失败')
      } finally {
        this.loading = false
      }
    },

    getImageUrl(url) {
      if (!url) return ''
      if (url.startsWith('http')) return url
      return `${import.meta.env.VITE_ASSET_BASE_URL || ''}${url}`
    },

    getCategoryType(category) {
      const typeMap = {
        '公告': 'danger',
        '活动': 'warning',
        '技巧': 'success'
      }
      return typeMap[category] || 'info'
    },
    checkIsFavorited() {
      if (!auth.isAuthenticated() || !this.news) return
      const user = auth.getUser()
      const userId = user ? user.userId : 0
      collectsApi.ajaxIsFavorited({
        keyId: this.news.id,
        createBy: userId
      })
        .then(res => {
          if (res.data.code === 0) {
            this.isFavorited = res.data.isFavorited || false
            this.collectId = res.data.collectId || null
          }
        })
        .catch(err => {
          console.error('检查收藏状态失败', err)
        })
    },

    handleFavorite() {
      if (!auth.isAuthenticated()) {
        this.$message.warning('请先登录')
        this.$router.push('/login')
        return
      }
      if (!this.news) return

      const user = auth.getUser()
      const userId = user ? user.userId : 0

      if (!this.isFavorited) {
        collectsApi.saveCollect({
          keyId: this.news.id,
          createBy: userId
        })
          .then(res => {
            if (res.data.code === 0) {
              this.isFavorited = true
              this.displayLikes++
              this.$message.success('收藏成功')
              this.checkIsFavorited()
            } else {
              this.$message.error(res.data.msg || '收藏失败')
            }
          })
          .catch(err => {
            console.error('收藏失败', err)
            this.$message.error('网络错误，收藏失败')
          })
      } else {
        if (!this.collectId) {
          this.$message.error('收藏记录不存在，无法取消')
          return
        }
        collectsApi.removeCollect(this.collectId)
          .then(res => {
            if (res.data.code === 0) {
              this.isFavorited = false
              this.collectId = null
              this.displayLikes = Math.max(0, this.displayLikes - 1)
              this.$message.success('已取消收藏')
            } else {
              this.$message.error(res.data.msg || '取消收藏失败')
            }
          })
          .catch(err => {
            console.error('取消收藏失败', err)
            this.$message.error('网络错误，取消收藏失败')
          })
      }
    },
    handleShare() {
      this.$message({
        message: '分享链接已复制到剪贴板',
        type: 'success'
      })
    },
    handleCopy() {
      this.$message({
        message: '链接已复制',
        type: 'success'
      })
    },
    goToDetail(id) {
      this.$router.push(`/news/${id}`)
      this.$nextTick(() => {
        window.scrollTo(0, 0)
      })
    }
  }
}
</script>

<style scoped>
.news-detail {
  min-height: 100vh;
  background: linear-gradient(180deg, #667eea 0%, #667eea 200px, #f5f7fa 200px, #f5f7fa 100%);
}

.detail-header {
  padding: 20px 30px;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.back-btn {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  color: white;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 10px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
}

.breadcrumb span {
  cursor: pointer;
  transition: color 0.3s ease;
}

.breadcrumb span:hover {
  color: white;
}

.breadcrumb .current {
  color: white;
  cursor: default;
}

.breadcrumb i {
  font-size: 12px;
}

.detail-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 30px 40px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 24px;
}

.article-content {
  min-width: 0;
  background: white;
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
}

.article-header {
  margin-bottom: 32px;
}

.article-category {
  margin-bottom: 16px;
}

.article-title {
  margin: 0 0 20px 0;
  font-size: 32px;
  font-weight: 700;
  color: #1a1a2e;
  line-height: 1.4;
}

.article-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
  flex-wrap: wrap;
  gap: 16px;
}

.meta-left,
.meta-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #909399;
}

.meta-item .author-name {
  font-weight: 500;
  color: #606266;
}

.stat-item {
  cursor: pointer;
  transition: color 0.3s ease;
}

.stat-item:hover {
  color: #667eea;
}

.like-icon {
  color: #f5576c;
}

.article-image {
  width: 100%;
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 32px;
}

.article-image img {
  width: 100%;
  height: auto;
  display: block;
}

.article-summary {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.08) 0%, rgba(118, 75, 162, 0.08) 100%);
  border-left: 4px solid #667eea;
  padding: 20px 24px;
  border-radius: 0 12px 12px 0;
  margin-bottom: 32px;
  display: flex;
  gap: 16px;
}

.summary-icon {
  font-size: 24px;
  color: #667eea;
  flex-shrink: 0;
  margin-top: 4px;
}

.article-summary p {
  margin: 0;
  font-size: 16px;
  color: #606266;
  line-height: 1.7;
  font-style: italic;
}

.article-body {
  margin-bottom: 40px;
}

.content-text {
  margin-bottom: 24px;
  min-width: 0;
  overflow: hidden;
  word-break: break-word;
  overflow-wrap: anywhere;
}

.content-text>>>p {
  margin: 0;
  font-size: 16px;
  color: #303133;
  line-height: 1.9;
}

.content-text>>>img,
.content-text>>>video,
.content-text>>>iframe {
  max-width: 100%;
  height: auto;
}

.content-text>>>table {
  max-width: 100%;
  display: block;
  overflow-x: auto;
  border-collapse: collapse;
}

.article-footer {
  padding-top: 32px;
  border-top: 1px solid #f0f0f0;
}

.footer-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.footer-actions .el-button.liked {
  background: linear-gradient(135deg, #f5576c 0%, #f093fb 100%);
  border: none;
}

.footer-tags {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.article-sidebar {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.sidebar-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
}

.sidebar-title {
  margin: 0 0 20px 0;
  font-size: 18px;
  font-weight: 600;
  color: #1a1a2e;
  padding-bottom: 12px;
  border-bottom: 2px solid #667eea;
  display: inline-block;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.author-avatar {
  border: 3px solid #f0f0f0;
}

.author-detail {
  flex: 1;
}

.author-name {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 4px;
}

.author-desc {
  font-size: 13px;
  color: #909399;
}

.follow-btn {
  width: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.related-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.related-item {
  display: flex;
  gap: 12px;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.related-item:hover {
  transform: translateX(4px);
}

.related-image {
  width: 80px;
  height: 60px;
  flex-shrink: 0;
  border-radius: 8px;
  overflow: hidden;
}

.related-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.related-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.related-title {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  line-height: 1.4;
  margin-bottom: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.related-time {
  font-size: 12px;
  color: #909399;
}

@media (max-width: 1200px) {
  .detail-container {
    grid-template-columns: 1fr;
  }

  .article-sidebar {
    order: -1;
  }
}

@media (max-width: 768px) {
  .detail-header {
    padding: 16px;
  }

  .detail-container {
    padding: 0 16px 30px;
  }

  .article-content {
    padding: 24px;
  }

  .article-title {
    font-size: 24px;
  }

  .article-meta {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
