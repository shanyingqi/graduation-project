<template>
  <div class="home">
    <div class="carousel-section">
      <el-carousel :interval="4000" arrow="always" height="450px" class="custom-carousel">
        <el-carousel-item v-for="item in carouselItems" :key="item.id">
          <div class="carousel-item" :style="{ backgroundImage: 'url(' + item.image + ')' }">
            <div class="carousel-overlay"></div>
            <div class="carousel-text">
              <h2>{{ item.title }}</h2>
              <p>{{ item.subtitle }}</p>
              <el-button type="primary" size="large" class="carousel-btn" @click="goToNewsDetail(item.id)">立即查看</el-button>
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>
    </div>

    <div class="section product-recommend">
      <div class="section-header">
        <div class="header-left">
          <div class="section-icon">
            <i class="el-icon-goods"></i>
          </div>
          <h2>商品推荐</h2>
          <span class="section-subtitle">精选好物，等你来挑</span>
        </div>
        <el-button type="text" class="more-btn" @click="$router.push('/products')">
          查看更多 <i class="el-icon-arrow-right"></i>
        </el-button>
      </div>
      <el-row :gutter="24">
        <el-col :span="6" v-for="product in recommendedProducts" :key="product.id">
          <div class="product-card" @click="$router.push(`/products/${product.id}`)">
            <div class="product-image">
              <img :src="product.image" :alt="product.name">
              <div class="product-badge" v-if="product.isSold">已售</div>
              <div class="product-hover">
                <el-button type="primary" size="small" icon="el-icon-view">查看详情</el-button>
              </div>
            </div>
            <div class="product-info">
              <div class="product-type">{{ product.typeName }}</div>
              <h3 class="product-name">{{ product.name }}</h3>
              <div class="product-bottom">
                <span class="product-price">¥{{ product.price }}</span>
                <span class="product-seller">{{ product.merchantName }}</span>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <div class="section merchant-recommend">
      <div class="section-header">
        <div class="header-left">
          <div class="section-icon">
            <i class="el-icon-s-shop"></i>
          </div>
          <h2>优质商家</h2>
          <span class="section-subtitle">诚信经营，放心购买</span>
        </div>
        <el-button type="text" class="more-btn" @click="$router.push('/merchants')">
          查看更多 <i class="el-icon-arrow-right"></i>
        </el-button>
      </div>
      <el-row :gutter="24">
        <el-col :span="6" v-for="merchant in recommendedMerchants" :key="merchant.userId">
          <div class="merchant-card" @click="$router.push(`/merchants/${merchant.userId}`)">
            <div class="merchant-header">
              <div class="merchant-avatar">
                <img :src="merchant.imgUrl" :alt="merchant.name">
                <div class="merchant-level">
                  <i class="el-icon-medal"></i>
                </div>
              </div>
            </div>
            <div class="merchant-info">
              <h3 class="merchant-name">{{ merchant.name }}</h3>
              <div class="merchant-stats">
                {{ merchant.remark }}
              </div>
            </div>
            <div class="merchant-footer">
              <el-button type="primary" size="small" class="enter-btn">进入店铺</el-button>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script>
import memberApi from '@/api/members'
import productApi from '@/api/products'
import newsApi from '@/api/news'
import auth from '@/utils/auth'
import { filterExcludeOwnProducts } from '@/utils/productPublic'

export default {
  name: 'Home',
  data() {
    return {
      carouselItems: [],
      recommendedProducts: [],
      recommendedMerchants: [],
      userDO: {}
    }
  },
  computed: {
    isAuthenticated() {
      return auth.isAuthenticated()
    }
  },
  created() {
    this.userDO = auth.getUser() || {}
    this.loadData()
  },
  methods: {
    async loadData() {
      const user = auth.getUser() || {}
      this.userDO = user
      
      try {
        const [newsRes, productsRes, merchantsRes] = await Promise.all([
          newsApi.getAllNewsList(),
          productApi.getAllProductsListIndex(),
          memberApi.getAllUserListIndex()
        ])

        if (newsRes.data.code === 0) {
          const newsData = (newsRes.data.data || [])
            .filter(item => Number(item.state) === 1)
          this.carouselItems = newsData.slice(0, 3).map(news => ({
            id: news.id,
            title: news.name,
            subtitle: news.remark,
            image: this.getImageUrl(news.imgUrl)
          }))
        }

        if (productsRes.data.code === 0) {
          const productsData = filterExcludeOwnProducts(productsRes.data.data || [])
          this.recommendedProducts = productsData.slice(0, 4).map(product => ({
            id: product.id,
            name: product.name,
            typeName: product.typeName,
            price: product.price,
            merchantName: product.merchantName || '商家',
            image: this.getImageUrl(product.imgUrl),
            isSold: product.flag === 2
          }))
        }

        if (merchantsRes.data.code === 0) {
          const merchantsData = merchantsRes.data.data || []
          this.recommendedMerchants = merchantsData.slice(0, 4).map(merchant => ({
            userId: merchant.userId,
            name: merchant.username,
            remark: merchant.remark || '诚信商家',
            imgUrl: this.getImageUrl(merchant.imgUrl),
            successRate: 95,
            soldCount: merchant.soldCount || 0
          }))
        }
      } catch (err) {
        console.error('加载数据失败', err)
      }
    },

    getImageUrl(url) {
      if (!url) return ''
      if (url.startsWith('http')) return url
      return `${import.meta.env.VITE_ASSET_BASE_URL || ''}${url}`
    },

    goToNewsDetail(id) {
      this.$router.push(`/news/${id}`)
    }
  }
}
</script>

<style scoped>
.home {
  padding-bottom: 60px;
}

.home-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-welcome {
  color: white;
  font-size: 20px;
  font-weight: 600;
}

.auth-buttons {
  display: flex;
  gap: 12px;
}

.auth-buttons .el-button {
  background: rgba(255, 255, 255, 0.9);
  border-color: white;
  color: #667eea;
}

.carousel-section {
  margin-bottom: 50px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
}

.custom-carousel >>> .el-carousel__arrow {
  background: rgba(102, 126, 234, 0.9);
  width: 50px;
  height: 50px;
  font-size: 24px;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.custom-carousel >>> .el-carousel__arrow:hover {
  background: rgba(118, 75, 162, 0.95);
  transform: scale(1.1);
}

.carousel-item {
  width: 100%;
  height: 450px;
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.carousel-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.6) 0%, rgba(0, 0, 0, 0.4) 100%);
}

.carousel-text {
  position: relative;
  z-index: 2;
;
  text-align: center;
  color: white;
  animation: fadeInUp 0.8s ease;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.carousel-text h2 {
  font-size: 42px;
  font-weight: 700;
  margin: 0 0 16px 0;
  text-shadow: 2px 2px 8px rgba(0, 0, 0, 0.5);
}

.carousel-text p {
  font-size: 18px;
  margin: 0 0 30px 0;
  opacity: 0.9;
}

.carousel-btn {
  background: rgba(255, 255, 255, 0.2);
  border-color: white;
  color: white;
  padding: 14px 40px;
  font-size: 18px;
  font-weight: 600;
  border-radius: 30px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.4);
  transition: all 0.3s ease;
}

.carousel-btn:hover {
  background: white;
  color: #667eea;
  transform: scale(1.05);
}

.section {
  margin-bottom: 50px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 3px solid transparent;
  border-image: linear-gradient(90deg, #667eea, #764ba2) 1;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.section-icon {
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.section-icon i {
  font-size: 26px;
  color: white;
}

.section-header h2 {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  color: #1a1a2e;
}

.section-subtitle {
  font-size: 14px;
  color: #888;
  margin-left: 8px;
}

.more-btn {
  font-size: 15px;
  color: #667eea;
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  transition: color 0.3s ease;
}

.more-btn:hover {
  color: #764ba2;
}

.product-card {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  position: relative;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 30px rgba(102, 126, 234, 0.15);
}

.product-image {
  width: 100%;
  height: 220px;
  overflow: hidden;
  position: relative;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.product-card:hover .product-image img {
  transform: scale(1.05);
}

.product-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(245, 87, 108, 0.4);
}

.product-hover {
  position: absolute;
  bottom: 12px;
  right: 12px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.product-card:hover .product-hover {
  opacity: 1;
}

.product-info {
  padding: 16px;
}

.product-type {
  font-size: 13px;
  color: #667eea;
  margin-bottom: 8px;
  display: inline-block;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.05) 100%);
  padding: 4px 12px;
  border-radius: 6px;
}

.product-name {
  margin: 0 0 10px 0;
  font-size: 18px;
  color: #1a1a2e;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.product-price {
  font-size: 22px;
  font-weight: 700;
  color: #f5576c;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.product-seller {
  color: #909399;
}

.merchant-card {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.merchant-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 30px rgba(17, 153, 142, 0.15);
}

.merchant-header {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  padding: 30px 20px;
  text-align: center;
  position: relative;
}

.merchant-avatar {
  width: 120px;
  height: 120px;
  margin: 0 auto;
  border-radius: 50%;
  overflow: hidden;
  border: 4px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  position: relative;
}

.merchant-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.merchant-level {
  position: absolute;
  bottom: -5px;
  right: -5px;
  width: 34px;
  height: 34px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.merchant-level i {
  font-size: 18px;
}

.merchant-info {
  padding: 20px;
  text-align: center;
}

.merchant-name {
  margin: 0 0 12px 0;
  font-size: 20px;
  color: #1a1a2e;
}

.merchant-remark {
  margin: 0;
  font-size: 14px;
  color: #909399;
}

.merchant-stats {
  display: flex;
  justify-content: center;
  gap: 30px;
  margin-top: 16px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #11998e;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: #666;
}

.stat-divider {
  width: 1px;
  height: 30px;
  background: #e8e8e8;
}

.merchant-footer {
  margin-top: 16px;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0 0 20px;
}

.enter-btn {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  border: none;
  color: white;
  padding: 10px 40px;
  font-size: 15px;
  font-weight: 500;
  border-radius: 20px;
  box-shadow: 0 4px 12px rgba(17, 153, 142, 0.3);
  transition: all 0.3s ease;
}

.enter-btn:hover {
  background: linear-gradient(135deg, #38ef7d 0%, #11998e 100%);
  transform: translateY(-2px);
}
</style>
