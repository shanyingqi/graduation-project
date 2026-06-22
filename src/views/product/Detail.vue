<template>
  <div class="product-detail" v-loading="loading">
    <el-button icon="el-icon-arrow-left" @click="$router.back()">返回</el-button>
    <div class="detail-container" style="margin-top: 20px;" v-if="product">
      <el-row :gutter="40">
        <el-col :span="12">
          <div class="product-image">
            <img :src="product.image" :alt="product.name">
          </div>
        </el-col>
        <el-col :span="12">
          <h1 class="product-name">{{ product.name }}</h1>
          <div class="product-remark">{{ product.remark }}</div>
          <el-alert
            v-if="isOwnProduct"
            type="info"
            :closable="false"
            show-icon
            title="这是您发布的商品，无法购买自己的商品"
            style="margin-bottom: 16px;"
          ></el-alert>
          <div class="price-container">
            <el-tag v-if="product.state === '3'" type="danger" size="medium" class="sold-tag-detail">
              <i class="el-icon-sold-out"></i> 已售卖
            </el-tag>
            <div class="price-wrapper">
              <span class="price-label">现价</span>
              <span class="product-price">¥{{ product.price }}</span>
              <span class="product-original-price" v-if="product.oldPrice">¥{{ product.oldPrice }}</span>
            </div>
            <el-tag type="danger" size="medium" class="discount-tag" v-if="product.originalPrice && product.state !== '3'">
              <i class="el-icon-present"></i>
              限时优惠 {{ Math.round((1 - product.price / product.oldPrice) * 100) }}%
            </el-tag>
            <div class="save-info" v-if="product.oldPrice && product.state !== '3'">
              <i class="el-icon-coin"></i>
              立省 ¥{{ product.oldPrice - product.price }}
            </div>
          </div>
          <div class="action-buttons" v-if="product.state !== '3' && !isOwnProduct">
            <el-button type="primary" size="large" icon="el-icon-shopping-cart-2" @click="addToCart">加入购物车</el-button>
            <el-button size="large" :type="isFavorited ? 'danger' : 'default'" :icon="isFavorited ? 'el-icon-star-off' : 'el-icon-star-on'" @click="toggleFavorite">
              {{ isFavorited ? '取消收藏' : '收藏' }}
            </el-button>
            <el-button type="info" size="large" icon="el-icon-chat-dot-round" @click="goToChat" v-if="!isOwnProduct">
              咨询商家
            </el-button>
            <el-button type="danger" plain size="large" icon="el-icon-warning-outline" @click="reportVisible = true">
              举报
            </el-button>
          </div>
          <div class="action-buttons owner-actions" v-else-if="product.state !== '3' && isOwnProduct">
            <el-button type="primary" plain size="large" icon="el-icon-goods" @click="$router.push('/mine/products')">
              前往我的商品
            </el-button>
          </div>
          <div class="action-buttons sold-actions" v-else-if="product.state === '3'">
            <el-button type="info" size="large" icon="el-icon-chat-dot-round" @click="goToChat" v-if="!isOwnProduct">
              咨询商家
            </el-button>
            <el-button type="danger" plain size="large" icon="el-icon-warning-outline" @click="reportVisible = true">
              举报
            </el-button>
          </div>
          
          <div class="merchant-info" @click="goMerchantPage">
            <el-avatar :size="50" :src="merchant.avatar"></el-avatar>
            <div class="merchant-detail">
              <div class="merchant-name">{{ merchant.name }}</div>
              <div class="merchant-stats">
                <span>成功率: {{ merchant.successRate }}%</span>
                <span>已售: {{ merchant.soldCount }}</span>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>

      <div class="section">
        <h3 class="section-title">商品简介</h3>
        <p class="section-content" v-html="$sanitizeHtml(product.content)"></p>
      </div>

      <div class="section">
        <h3 class="section-title">商家简介</h3>
        <p class="section-content" v-html="$sanitizeHtml(merchant.content)"></p>
      </div>

      <div class="section">
        <h3 class="section-title">评价列表</h3>
        <div class="reviews-list">
          <div class="review-item" v-for="review in productReviews" :key="review.id">
            <div class="review-header">
              <el-avatar :size="32" :src="review.avatar" class="review-avatar"></el-avatar>
              <span class="review-user">{{ review.createName }}</span>
              <span class="review-time">{{ review.createTimeStr }}</span>
            </div>
            <div class="review-content">{{ review.remark }}</div>
          </div>
          <el-empty v-if="productReviews.length === 0" description="暂无评价"></el-empty>
        </div>
      </div>
    </div>

    <chat-dialog ref="chatDialog"></chat-dialog>
    <report-dialog
      :visible.sync="reportVisible"
      target-type="product"
      :target-id="product ? product.id : ''"
      :target-name="product ? product.name : ''"
    ></report-dialog>
  </div>
</template>

<script>
import productApi from '@/api/products'
import reviewsApi from '@/api/reviews'
import cartApi from '@/api/cart'
import collectsApi from '@/api/collects'
import auth from '@/utils/auth'
import { isPublicVisibleProduct, isOwnProduct as checkOwnProduct } from '@/utils/productPublic'
import ChatDialog from '@/components/ChatDialog.vue'
import ReportDialog from '@/components/ReportDialog.vue'

export default {
  name: 'ProductDetail',
  components: {
    ChatDialog,
    ReportDialog
  },
  data() {
    return {
      product: null,
      merchant: null,
      productReviews: [],
      isFavorited: false,
      collectId: null,
      reportVisible: false,
      userAvatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534b55b7ab.jpeg',
      loading: false
    }
  },
  computed: {
    isOwnProduct() {
      if (!this.product) return false
      return checkOwnProduct(this.product, auth.getUserId())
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
        const [productRes, reviewsRes] = await Promise.all([
          productApi.getProductById(id),
          reviewsApi.ajaxReviewList({ keyId: id })
        ])

        if (productRes.data.code === 0) {
          const raw = productRes.data.data
          if (!isPublicVisibleProduct(raw)) {
            this.$message.warning('商品未通过审核或未上架')
            this.product = null
            this.$router.replace('/products')
            return
          }
          this.product = {
            id: raw.id,
            name: raw.name,
            image: this.getImageUrl(raw.imgUrl),
            price: raw.price,
            oldPrice: raw.oldPrice,
            remark: raw.remark,
            content: raw.content,
            merchantId: raw.createBy,
            num: raw.num,
            createBy: raw.createBy,
            state: raw.state
          }
          this.merchant = {
            createBy: productRes.data.merchant.userId,
            name: productRes.data.merchant.name,
            remark: productRes.data.merchant.remark,
            content: productRes.data.merchant.content,
            avatar: this.getImageUrl(productRes.data.merchant.imgUrl),
            successRate: 95,
            soldCount: 100,
          }

          this.checkIsFavorited()
        }

        if (reviewsRes.data.code === 0) {
          this.productReviews = (reviewsRes.data.data || []).map(item => ({
            id: item.id,
            createName: item.createName || '匿名用户',
            remark: item.remark,
            createTimeStr: item.createTimeStr,
            avatar: this.getImageUrl(item.createImgUrl)
          }))
        }
      } catch (err) {
        if (err.isAuthError) return
        console.error('加载商品详情失败', err)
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

    addToCart() {
      if (!auth.isAuthenticated()) {
        this.$message.warning('请先登录')
        this.$router.push('/login')
        return
      }
      if (!this.product) return
      if (this.isOwnProduct) {
        this.$message.warning('不能购买自己发布的商品')
        return
      }
      const userDO = auth.getUser()
      const userId = userDO ? userDO.userId : 0
      const cartData = {
        keyId: this.product.id,
        price: this.product.price,
        num: 1,
        createBy: userId
      }
      cartApi.saveCart(cartData)
        .then(res => {
          if (res.data.code === 0) {
            this.$message.success('已加入购物车')
          } else {
            this.$message.error(res.data.msg || '加入购物车失败')
          }
        })
        .catch(err => {
          console.error('加入购物车失败', err)
          this.$message.error('网络错误，操作失败')
        })
    },

    toggleFavorite() {
      if (!auth.isAuthenticated()) {
        this.$message.warning('请先登录')
        this.$router.push('/login')
        return
      }
      if (!this.product) return
      
      if (!this.isFavorited) {
        const userDO = auth.getUser()
        const userId = userDO ? userDO.userId : 0
        const collectData = {
          keyId: this.product.id,
          createBy: userId
        }
        collectsApi.saveCollect(collectData)
          .then(res => {
            if (res.data.code === 0) {
              this.isFavorited = true
              this.$message.success('收藏成功')
            } else {
              this.$message.error(res.data.msg || '收藏失败')
            }
          })
          .catch(err => {
            console.error('收藏失败', err)
            this.$message.error('网络错误，操作失败')
          })
      } else {
        this.isFavorited = false
        this.$confirm('确定要取消收藏该商品吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          collectApi.removeCollect(this.collectId)
              .then(res => {
                if (res.data.code === 0) {
                  this.$message.success('已取消收藏')
                  if (this.tableData.length === 1 && this.pagination.page > 1) {
                    this.pagination.page--
                  }
                  this.loadData()
                } else {
                  this.$message.error(res.data.msg || '取消收藏失败')
                }
              })
              .catch(err => {
                console.error('取消收藏失败', err)
                this.$message.error('网络错误，取消收藏失败')
              })
        }).catch(() => {})
      }
    },

    checkIsFavorited() {
      const userDO = auth.getUser()
      if (!userDO) return
      const userId = userDO ? userDO.userId : 0

      const params = {
        keyId: this.product.id,
        createBy: userId
      }
      collectsApi.ajaxIsFavorited(params)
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

    goToChat() {
      if (!auth.isAuthenticated()) {
        this.$message.warning('请先登录')
        this.$router.push('/login')
        return
      }
      if (this.isOwnProduct) {
        this.$message.warning('不能咨询自己')
        return
      }
      if (this.merchant && this.merchant.createBy) {
        this.$refs.chatDialog.open(this.merchant.createBy)
      }
    },

    goMerchantPage() {
      if (!this.merchant || !this.merchant.createBy) return
      if (this.isOwnProduct) {
        this.$router.push('/mine/products')
        return
      }
      this.$router.push(`/merchants/${this.merchant.createBy}`)
    }
  }
}
</script>

<style scoped>
.product-detail {
  padding: 20px 0;
}

.detail-container {
  background: #fff;
  padding: 40px;
  border-radius: 8px;
}

.product-image {
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: auto;
  display: block;
}

.product-name {
  font-size: 28px;
  color: #333;
  margin: 0 0 16px 0;
}

.product-remark {
  font-size: 15px;
  color: #666;
  margin-bottom: 20px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.price-container {
  margin-bottom: 28px;
  padding: 24px;
  background: linear-gradient(135deg, #fff5f5 0%, #fff0f0 100%);
  border-radius: 12px;
  border: 1px solid #ffe0e0;
}

.price-wrapper {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 16px;
}

.price-label {
  font-size: 14px;
  color: #909399;
  font-weight: 500;
}

.product-price {
  font-size: 36px;
  color: #f5576c;
  font-weight: bold;
  line-height: 1;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.product-original-price {
  font-size: 18px;
  color: #c0c4cc;
  text-decoration: line-through;
}

.discount-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border: none;
  font-weight: bold;
  color: white !important;
  padding: 8px 16px;
  border-radius: 20px;
  margin-bottom: 12px;
}

.discount-tag >>> .el-tag__content {
  color: white !important;
  font-weight: bold !important;
}

.save-info {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #f5576c;
  font-weight: 500;
  padding: 6px 12px;
  background: white;
  border-radius: 16px;
}

.action-buttons {
  display: flex;
  gap: 12px;
  margin-bottom: 32px;
  flex-wrap: wrap;
}

.sold-tag-detail {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border: none;
  font-weight: bold;
  color: white !important;
  padding: 10px 20px;
  border-radius: 20px;
  font-size: 18px;
  margin-bottom: 16px;
}

.sold-tag-detail >>> .el-tag__content {
  color: white !important;
  font-weight: bold !important;
  font-size: 16px !important;
}

.sold-actions {
  opacity: 0.7;
}

.merchant-info {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.merchant-info:hover {
  background: #e6f1ff;
}

.merchant-detail {
  flex: 1;
}

.merchant-name {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.merchant-stats {
  display: flex;
  gap: 20px;
  font-size: 14px;
  color: #999;
}

.section {
  margin-top: 40px;
  padding-top: 24px;
  border-top: 1px solid #ebeef5;
}

.section-title {
  font-size: 20px;
  color: #333;
  margin: 0 0 16px 0;
}

.section-content {
  font-size: 15px;
  color: #666;
  line-height: 1.8;
  margin: 0;
}

.reviews-list {
  margin-top: 16px;
}

.review-item {
  padding: 20px 0;
  border-bottom: 1px solid #ebeef5;
}

.review-item:last-child {
  border-bottom: none;
}

.review-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.review-avatar {
  flex-shrink: 0;
}

.review-user {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.review-time {
  font-size: 13px;
  color: #999;
}

.review-content {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

</style>
