<template>
  <div class="merchant-detail" v-loading="loading">
    <el-button icon="el-icon-arrow-left" @click="$router.back()">返回</el-button>
    <div class="detail-container" style="margin-top: 20px;" v-if="merchant">
      <div class="merchant-header">
        <el-avatar :size="120" :src="merchant.avatar"></el-avatar>
        <div class="merchant-info">
          <h1 class="merchant-name">{{ merchant.name }}</h1>
          <p class="merchant-remark">{{ merchant.remark }}</p>
          <div class="merchant-actions" style="margin-top: 16px;" v-if="!isOwnMerchantShop">
            <el-button type="info" size="large" icon="el-icon-chat-dot-round" @click="goToChat">
              咨询商家
            </el-button>
          </div>
        </div>
      </div>
      <div class="section">
        <h3 class="section-title">商家简介</h3>
        <p class="section-content" v-html="$sanitizeHtml(merchant.content)"></p>
      </div>
      <div class="product-section">
        <el-alert
          v-if="isOwnMerchantShop"
          type="info"
          :closable="false"
          show-icon
          title="这是您的店铺，买家视角下不会展示您发布的商品；请前往「我的商品」管理"
          style="margin-bottom: 16px;"
        ></el-alert>
        <el-tabs v-model="activeTab">
          <el-tab-pane label="全部商品" name="all">
            <el-row :gutter="20">
              <el-col :span="6" v-for="product in merchantProducts" :key="product.id">
                <div class="product-card" @click="goToProductDetail(product.id)">
                  <div class="product-image">
                    <img :src="product.image" :alt="product.name">
                    <el-tag v-if="product.isSold" type="danger" size="small" class="sold-tag">已售</el-tag>
                  </div>
                  <div class="product-info">
                    <h3 class="product-name">{{ product.name }}</h3>
                    <p class="product-price">¥{{ product.price }}</p>
                  </div>
                </div>
              </el-col>
            </el-row>
          </el-tab-pane>
          <el-tab-pane label="已售商品" name="sold">
            <el-row :gutter="20">
              <el-col :span="6" v-for="product in soldProducts" :key="product.id">
                <div class="product-card" @click="goToProductDetail(product.id)">
                  <div class="product-image">
                    <img :src="product.image" :alt="product.name">
                    <el-tag type="danger" size="small" class="sold-tag">已售</el-tag>
                  </div>
                  <div class="product-info">
                    <h3 class="product-name">{{ product.name }}</h3>
                    <p class="product-price">¥{{ product.price }}</p>
                  </div>
                </div>
              </el-col>
            </el-row>
            <el-empty v-if="soldProducts.length === 0" description="暂无已售商品"></el-empty>
          </el-tab-pane>
          <el-tab-pane label="未售商品" name="unsold">
            <el-row :gutter="20">
              <el-col :span="6" v-for="product in unsoldProducts" :key="product.id">
                <div class="product-card" @click="goToProductDetail(product.id)">
                  <div class="product-image">
                    <img :src="product.image" :alt="product.name">
                  </div>
                  <div class="product-info">
                    <h3 class="product-name">{{ product.name }}</h3>
                    <p class="product-price">¥{{ product.price }}</p>
                  </div>
                </div>
              </el-col>
            </el-row>
            <el-empty v-if="unsoldProducts.length === 0" description="暂无未售商品"></el-empty>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>

    <chat-dialog ref="chatDialog"></chat-dialog>
  </div>
</template>

<script>
import memberApi from '@/api/members'
import productApi from '@/api/products'
import auth from '@/utils/auth'
import ChatDialog from '@/components/ChatDialog.vue'

export default {
  name: 'MerchantDetail',
  components: {
    ChatDialog
  },
  data() {
    return {
      merchant: null,
      merchantProducts: [],
      activeTab: 'all',
      loading: false
    }
  },
  computed: {
    isOwnMerchantShop() {
      const user = auth.getUser()
      const shopUserId = this.$route.params.id
      return user && shopUserId && String(user.userId) === String(shopUserId)
    },
    soldProducts() {
      return this.merchantProducts.filter(p => p.isSold)
    },
    unsoldProducts() {
      return this.merchantProducts.filter(p => !p.isSold)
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
        const [merchantRes, productsRes] = await Promise.all([
          memberApi.getMemberById(id),
          productApi.getAllProductsList({ createBy: id })
        ])

        if (merchantRes.data.code === 0) {
          const data = merchantRes.data.data
          this.merchant = {
            id: data.id,
            name: data.username,
            remark: data.remark || '诚信商家',
            content: data.content || '诚信商家',
            avatar: this.getImageUrl(data.avatar || data.imgUrl),
            successRate: 95,
            soldCount: 0
          }
        }

        if (productsRes.data.code === 0) {
          const allProducts = productsRes.data.data || []
          this.merchantProducts = allProducts.map(item => ({
            id: item.id,
            name: item.name,
            image: this.getImageUrl(item.imgUrl),
            price: item.price,
            isSold: item.state === '3' || (item.num != null && Number(item.num) <= 0)
          }))
        }
      } catch (err) {
        if (err.isAuthError) return
        console.error('加载商家详情失败', err)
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

    goToProductDetail(id) {
      if (this.isOwnMerchantShop) {
        this.$message.info('请前往「我的商品」管理')
        this.$router.push('/mine/products')
        return
      }
      this.$router.push(`/products/${id}`)
    },

    goToChat() {
      if (!auth.isAuthenticated()) {
        this.$message.warning('请先登录')
        this.$router.push('/login')
        return
      }
      if (this.isOwnMerchantShop) {
        this.$message.warning('不能咨询自己')
        return
      }
      const merchantId = this.$route.params.id || (this.merchant && this.merchant.id)
      if (merchantId) {
        this.$refs.chatDialog.open(merchantId)
      }
    }
  }
}
</script>

<style scoped>
.merchant-detail {
  padding: 20px 0;
}

.detail-container {
  background: #fff;
  padding: 40px;
  border-radius: 8px;
}

.merchant-header {
  display: flex;
  align-items: center;
  gap: 30px;
  margin-bottom: 30px;
}

.merchant-info {
  flex: 1;
}

.merchant-name {
  font-size: 28px;
  color: #333;
  margin: 0 0 12px 0;
}

.merchant-remark {
  font-size: 15px;
  color: #666;
  margin: 0 0 20px 0;
}

.merchant-stats {
  display: flex;
  gap: 30px;
  font-size: 15px;
  color: #666;
}

.product-section {
  margin-top: 30px;
}

.product-card {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
  margin-bottom: 20px;
  position: relative;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.product-image {
  width: 100%;
  height: 180px;
  overflow: hidden;
  position: relative;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sold-tag {
  position: absolute;
  top: 10px;
  right: 10px;
}

.product-info {
  padding: 16px;
}

.product-name {
  font-size: 15px;
  color: #333;
  margin: 0 0 8px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-price {
  font-size: 18px;
  color: #f56c6c;
  font-weight: bold;
  margin: 0;
}
</style>
