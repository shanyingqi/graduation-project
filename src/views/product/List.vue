<template>
  <div class="product-list">
    <div class="page-header">
      <h2 class="page-title">商品列表</h2>
      <div class="filter-section">
        <div class="search-box">
          <el-input v-model="searchForm.name" placeholder="搜索商品名称" prefix-icon="el-icon-search" clearable
            @clear="handleSearch" @keyup.enter.native="handleSearch"></el-input>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">搜索</el-button>
        </div>
        <div class="filter-box">
          <span class="filter-label">售卖状态：</span>
          <el-select v-model="searchForm.state" placeholder="全部状态" clearable @change="handleSearch">
            <el-option label="全部状态" value=""></el-option>
            <el-option label="未售卖" value="1"></el-option>
            <el-option label="已售卖" value="3"></el-option>
          </el-select>

          <span class="filter-label" style="margin-left: 20px;">商品类型：</span>
          <el-select v-model="searchForm.typeId" placeholder="全部类型" clearable @change="handleSearch">
            <el-option label="全部类型" value=""></el-option>
            <el-option v-for="type in types" :key="type.id" :label="type.name" :value="type.id"></el-option>
          </el-select>

          <el-button style="margin-left: 20px;" icon="el-icon-refresh" @click="handleReset">重置</el-button>
        </div>
      </div>
    </div>

    <div class="product-grid" v-loading="loading">
      <div
        v-for="product in products"
        :key="'product-' + product.id"
        class="product-card"
        @click="$router.push(`/products/${product.id}`)"
      >
          <div class="product-image">
            <img :src="product.image" :alt="product.name">
            <el-tag v-if="product.state === '3'" type="danger" style="color: #e0e7ff" size="small"
              class="sold-tag">已售卖</el-tag>
            <el-tag v-if="product.state === '1'" type="danger" style="color: #e0e7ff;background: #b89b54" size="small"
              class="sold-tag">未售卖</el-tag>
          </div>
          <div class="product-info">
            <h3 class="product-name">{{ product.name }}</h3>
            <p class="product-type">{{ product.typeName }}</p>
            <div class="price-wrapper">
              <span class="product-price">¥{{ product.price }}</span>
              <span class="product-original-price" v-if="product.originalPrice">¥{{ product.originalPrice }}</span>
              <el-tag type="danger" size="mini" class="discount-tag" v-if="product.originalPrice"
                style="color: #e0e7ff">
                {{ Math.round((1 - product.price / product.originalPrice) * 100) }}%OFF
              </el-tag>
            </div>
          </div>
      </div>
    </div>

    <el-empty v-if="products.length === 0 && !loading" description="暂无符合条件的商品"></el-empty>

    <div class="pagination-wrapper" v-if="pagination.total > 0">
      <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange"
        :current-page="pagination.page" :page-sizes="[12, 24, 48]" :page-size="pagination.limit"
        layout="total, sizes, prev, pager, next" :total="pagination.total"></el-pagination>
    </div>
  </div>
</template>

<script>
import productApi from '@/api/products'
import typeApi from '@/api/types'
import { filterExcludeOwnProducts } from '@/utils/productPublic'

export default {
  name: 'ProductList',
  data() {
    return {
      products: [],
      types: [],
      loading: false,
      searchForm: {
        name: '',
        state: '',
        typeId: ''
      },
      pagination: {
        page: 1,
        limit: 12,
        total: 0
      }
    }
  },
  created() {
    this.loadData()
    this.loadTypes()
  },
  methods: {
    async loadData() {
      this.loading = true
      try {
        const params = {
          page: this.pagination.page,
          limit: this.pagination.limit
        }
        if (this.searchForm.name) params.name = this.searchForm.name
        if (this.searchForm.state) params.state = this.searchForm.state
        if (this.searchForm.typeId) params.typeId = this.searchForm.typeId

        const res = await productApi.getProductsList(params)
        if (res.data.code === 0) {
          const list = filterExcludeOwnProducts(res.data.data || res.data.rows || [])
          this.products = list.map(item => ({
            id: item.id,
            name: item.name,
            image: this.getImageUrl(item.imgUrl),
            price: item.price,
            originalPrice: item.oldPrice,
            typeName: item.typeName,
            typeId: item.typeId,
            state: String(item.state),
            createBy: item.createBy
          }))
          this.pagination.total = Number(res.data.total ?? res.data.count ?? list.length)
        }
      } catch (err) {
        if (err.isAuthError) return
        console.error('加载商品列表失败', err)
      } finally {
        this.loading = false
      }
    },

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

    getImageUrl(url) {
      if (!url) return ''
      if (url.startsWith('http')) return url
      return `${import.meta.env.VITE_ASSET_BASE_URL || ''}${url}`
    },

    handleSearch() {
      this.pagination.page = 1
      this.loadData()
    },

    handleReset() {
      this.searchForm = {
        name: '',
        state: '',
        typeId: ''
      }
      this.pagination.page = 1
      this.loadData()
    },

    handleSizeChange(val) {
      this.pagination.limit = val
      this.pagination.page = 1
      this.loadData()
    },

    handleCurrentChange(val) {
      this.pagination.page = val
      this.loadData()
    }
  }
}
</script>

<style scoped>
.product-list {
  padding: 20px 0;
}

.page-header {
  margin-bottom: 30px;
  padding: 24px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
}

.page-title {
  margin: 0 0 20px 0;
  font-size: 28px;
  color: #1a1a2e;
  font-weight: 700;
}

.filter-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-box {
  display: flex;
  gap: 12px;
  max-width: 500px;
}

.search-box>>>.el-input {
  flex: 1;
}

.filter-box {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.filter-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.result-info {
  margin-bottom: 20px;
  font-size: 14px;
  color: #909399;
}

.result-count {
  font-size: 18px;
  font-weight: 700;
  color: #667eea;
  margin: 0 4px;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 24px;
  min-height: 120px;
}

@media (max-width: 1200px) {
  .product-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .product-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .product-grid {
    grid-template-columns: 1fr;
  }
}

.product-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  position: relative;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  height: 100%;
  display: flex;
  flex-direction: column;
}

.product-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 30px rgba(102, 126, 234, 0.2);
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
  transform: scale(1.1);
}

.sold-tag {
  position: absolute;
  top: 12px;
  right: 12px;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border: none;
  padding: 6px 14px;
  border-radius: 20px;
  font-weight: 600;
}

.product-info {
  padding: 20px;
}

.product-name {
  font-size: 16px;
  color: #1a1a2e;
  margin: 0 0 10px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}

.product-type {
  font-size: 13px;
  color: #909399;
  margin: 0 0 12px 0;
  display: inline-block;
  background: #f5f7fa;
  padding: 4px 12px;
  border-radius: 12px;
}

.price-wrapper {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}

.product-price {
  font-size: 24px;
  color: #f5576c;
  font-weight: bold;
  margin: 0;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.product-original-price {
  font-size: 14px;
  color: #c0c4cc;
  text-decoration: line-through;
}

.discount-tag {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border: none;
  font-weight: 600;
}

.pagination-wrapper {
  margin-top: 30px;
  display: flex;
  justify-content: center;
}

.pagination-wrapper>>>.el-pagination.is-background .el-pager li:not(.disabled).active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
</style>
