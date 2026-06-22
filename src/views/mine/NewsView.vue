<template>
  <div class="news-view" v-loading="loading">
    <el-button icon="el-icon-arrow-left" @click="$router.back()">返回</el-button>
    <div class="view-container" style="margin-top: 20px;" v-if="form.id">
      <h2 class="page-title">新闻详情</h2>
      
      <el-card class="info-card" shadow="never">
        <div class="info-row">
          <div class="info-label">新闻图片：</div>
          <div class="info-value">
            <div v-if="form.imgUrl" class="image-preview">
              <img :src="getImageUrl(form.imgUrl)" class="news-image">
            </div>
            <div v-else class="no-image">暂无图片</div>
          </div>
        </div>

        <div class="info-row">
          <div class="info-label">新闻名称：</div>
          <div class="info-value">{{ form.name }}</div>
        </div>

        <div class="info-row">
          <div class="info-label">新闻备注：</div>
          <div class="info-value">{{ form.remark }}</div>
        </div>

        <div class="info-row">
          <div class="info-label">新闻内容：</div>
          <div class="info-value content-html" v-html="$sanitizeHtml(form.content)"></div>
        </div>

        <div class="info-row">
          <div class="info-label">新闻状态：</div>
          <div class="info-value">
            <el-tag :type="form.state === 1 ? 'success' : 'info'">
              {{ form.state === 1 ? '已上线' : '未上线' }}
            </el-tag>
          </div>
        </div>

        <div class="info-row">
          <div class="info-label">创建时间：</div>
          <div class="info-value">{{ form.createTimeStr }}</div>
        </div>
      </el-card>
    </div>

    <el-empty v-if="!loading && !form.id" description="新闻不存在或已被删除"></el-empty>
  </div>
</template>

<script>
import newsApi from '@/api/news'

export default {
  name: 'NewsView',
  data() {
    return {
      loading: false,
      form: {
        id: null,
        imgUrl: '',
        name: '',
        remark: '',
        content: '',
        state: 0,
        createTimeStr: ''
      }
    }
  },
  created() {
    const id = this.$route.params.id
    if (id) {
      this.loadNewsDetail(id)
    }
  },
  methods: {
    async loadNewsDetail(id) {
      this.loading = true
      try {
        const res = await newsApi.getNewsById(id)
        if (res.data.code === 0) {
          this.form = { ...this.form, ...res.data.data }
        } else {
          this.$message.error(res.data.msg || '加载新闻详情失败')
        }
      } catch (err) {
        console.error('加载新闻详情失败', err)
        this.$message.error('网络错误，加载失败')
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
.news-view {
  padding: 24px;
}

.page-title {
  margin: 0 0 24px 0;
  font-size: 28px;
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
  height: 28px;
  background: linear-gradient(180deg, #667eea 0%, #764ba2 100%);
  border-radius: 2px;
}

.view-container {
  background: #fff;
  padding: 32px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
}

.info-card {
  border: none;
  border-radius: 12px;
}

.info-row {
  display: flex;
  padding: 20px 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  width: 150px;
  font-size: 15px;
  color: #606266;
  font-weight: 500;
  flex-shrink: 0;
  padding-right: 20px;
}

.info-value {
  flex: 1;
  font-size: 15px;
  color: #1a1a2e;
  line-height: 1.6;
}

.image-preview {
  width: 300px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.news-image {
  width: 100%;
  height: auto;
  display: block;
}

.no-image {
  padding: 40px;
  background: #f5f7fa;
  border-radius: 8px;
  color: #909399;
  text-align: center;
}

.content-html {
  line-height: 1.8;
  color: #1a1a2e;
}

.content-html >>> img {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
}

.content-html >>> table {
  width: 100%;
  border-collapse: collapse;
  margin: 12px 0;
}

.content-html >>> th,
.content-html >>> td {
  border: 1px solid #ebeef5;
  padding: 8px 12px;
  text-align: left;
}

.content-html >>> th {
  background: #f5f7fa;
  font-weight: 600;
}

.content-html >>> p {
  margin: 12px 0;
}

.content-html >>> ul,
.content-html >>> ol {
  margin: 12px 0;
  padding-left: 24px;
}
</style>
