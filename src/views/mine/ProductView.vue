<template>
  <div class="product-view" v-loading="loading">
    <el-button icon="el-icon-arrow-left" @click="$router.back()">返回</el-button>
    <div class="view-container" style="margin-top: 20px;" v-if="form.id">
      <h2 class="page-title">商品详情</h2>
      
      <el-card class="info-card" shadow="never">
        <div class="info-row">
          <div class="info-label">商品图片：</div>
          <div class="info-value">
            <div v-if="form.imgUrl" class="image-preview">
              <img :src="getImageUrl(form.imgUrl)" class="product-image">
            </div>
            <div v-else class="no-image">暂无图片</div>
          </div>
        </div>

        <div class="info-row">
          <div class="info-label">商品类型：</div>
          <div class="info-value">
            <el-tag type="primary">{{ getTypeName(form.typeId) }}</el-tag>
          </div>
        </div>

        <div class="info-row">
          <div class="info-label">商品名称：</div>
          <div class="info-value">{{ form.name }}</div>
        </div>

        <div class="info-row">
          <div class="info-label">商品备注：</div>
          <div class="info-value">{{ form.remark }}</div>
        </div>

        <div class="info-row">
          <div class="info-label">商品详情：</div>
          <div class="info-value content-html" v-html="$sanitizeHtml(form.content)"></div>
        </div>

        <div class="info-row">
          <div class="info-label">商品价格：</div>
          <div class="info-value price-value">¥{{ form.price }}</div>
        </div>

        <div class="info-row" v-if="form.oldPrice">
          <div class="info-label">原价：</div>
          <div class="info-value old-price">¥{{ form.oldPrice }}</div>
        </div>

        <div class="info-row">
          <div class="info-label">数量：</div>
          <div class="info-value">{{ form.num }} 件</div>
        </div>

        <div class="info-row">
          <div class="info-label">上架状态：</div>
          <div class="info-value">
            <el-tag v-if="form.state === '0'" type="info">草稿</el-tag>
            <el-tag v-else-if="form.state === '1'" type="success">已上线</el-tag>
            <el-tag v-else-if="form.state === '2'" type="warning">已下线</el-tag>
            <el-tag v-else-if="form.state === '3'" type="danger">已售出</el-tag>
            <el-tag v-else type="info">未知</el-tag>
          </div>
        </div>

        <div class="info-row" v-if="form.auditState != null && form.auditState !== ''">
          <div class="info-label">审核状态：</div>
          <div class="info-value">
            <el-tag v-if="form.auditState === '0'" type="warning">待审核</el-tag>
            <el-tag v-else-if="form.auditState === '1'" type="success">已通过</el-tag>
            <el-tag v-else-if="form.auditState === '2'" type="danger">已驳回</el-tag>
          </div>
        </div>

        <div class="info-row" v-if="form.auditRemark">
          <div class="info-label">审核备注：</div>
          <div class="info-value">{{ form.auditRemark }}</div>
        </div>

        <div class="info-row">
          <div class="info-label">创建时间：</div>
          <div class="info-value">{{ form.createTimeStr }}</div>
        </div>
      </el-card>
    </div>

    <el-empty v-if="!loading && !form.id" description="商品不存在或已被删除"></el-empty>
  </div>
</template>

<script>
import typeApi from '@/api/types'
import { loadManageProductById } from '@/utils/productManage'

export default {
  name: 'ProductView',
  data() {
    return {
      loading: false,
      types: [],
      form: {
        id: null,
        imgUrl: '',
        typeId: null,
        name: '',
        remark: '',
        content: '',
        price: null,
        oldPrice: null,
        num: 0,
        state: '0',
        flag: 0,
        auditState: '',
        auditRemark: '',
        createTimeStr: ''
      }
    }
  },
  created() {
    this.loadTypes()
    const id = this.$route.params.id
    if (id) {
      this.loadProductDetail(id)
    }
  },
  methods: {
    async loadTypes() {
      try {
        const res = await typeApi.getAllTypes()
        if (res.data.code === 0) {
          this.types = res.data.data || []
        }
      } catch (err) {
        console.error('加载商品类型失败', err)
      }
    },

    async loadProductDetail(id) {
      this.loading = true
      this.form.id = null
      try {
        const data = await loadManageProductById(id)
        this.form = { ...this.form, ...data }
      } catch (err) {
        console.error('加载商品详情失败', err)
        this.$message.error(err.message || '加载失败')
      } finally {
        this.loading = false
      }
    },

    getImageUrl(url) {
      if (!url) return ''
      if (url.startsWith('http')) return url
      return `${import.meta.env.VITE_ASSET_BASE_URL || ''}${url}`
    },

    getTypeName(typeId) {
      const type = this.types.find(t => t.id === typeId)
      return type ? type.name : '未知'
    }
  }
}
</script>

<style scoped>
.product-view {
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

.price-value {
  font-size: 28px;
  color: #f5576c;
  font-weight: bold;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.old-price {
  font-size: 18px;
  color: #c0c4cc;
  text-decoration: line-through;
}

.image-preview {
  width: 300px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.product-image {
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
