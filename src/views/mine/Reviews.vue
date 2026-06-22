<template>
  <div class="my-reviews">
    <div class="page-header">
      <h2 class="page-title">我的评价</h2>
      <span class="page-count">共 {{ pagination.total }} 条评价</span>
    </div>

    <el-tabs v-model="activeTab" @tab-click="onTabChange">
      <el-tab-pane label="我发出的评价" name="sent"></el-tab-pane>
      <el-tab-pane label="收到的评价" name="received"></el-tab-pane>
    </el-tabs>

    <el-card class="table-card" shadow="never">
      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column label="商品信息" width="400">
          <template slot-scope="scope">
            <div class="product-info-cell" @click="handleRowClick(scope.row)">
              <div class="product-img-wrapper">
                <img :src="resolveImg(scope.row.createImgUrl)" class="product-img">
              </div>
              <div class="product-detail">
                <div class="product-name">{{ scope.row.keyName || '商品' }}</div>
                <div class="product-sub" v-if="scope.row.reviewTypeLabel">{{ scope.row.reviewTypeLabel }}</div>
                <div class="product-price" v-if="scope.row.prices">¥{{ scope.row.prices }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column v-if="activeTab === 'received'" label="评价人" width="120" prop="createName"></el-table-column>
        <el-table-column label="评价内容" min-width="300" show-overflow-tooltip prop="remark"></el-table-column>
        <el-table-column label="评价时间" width="180" prop="createTimeStr"></el-table-column>
        <el-table-column v-if="activeTab === 'sent'" label="操作" width="100" fixed="right" align="center">
          <template slot-scope="scope">
            <el-button type="text" size="small" icon="el-icon-delete" style="color: #f56c6c;" @click="handleDelete(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper" v-if="activeTab === 'sent'">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.page"
          :page-sizes="[5, 10, 20, 50]"
          :page-size="pagination.limit"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
        ></el-pagination>
      </div>

      <el-empty v-if="tableData.length === 0 && !loading" :description="emptyText"></el-empty>
    </el-card>
  </div>
</template>

<script>
import reviewApi from '@/api/reviews'
import productApi from '@/api/products'
import orderProductsApi from '@/api/orderProducts'
import auth from '@/utils/auth'
import { resolveAssetUrl } from '@/utils/url'

export default {
  name: 'MyReviews',
  data() {
    return {
      loading: false,
      activeTab: 'sent',
      tableData: [],
      pagination: {
        page: 1,
        limit: 10,
        total: 0
      }
    }
  },
  computed: {
    emptyText() {
      return this.activeTab === 'sent' ? '暂无评价数据' : '暂无收到的评价'
    }
  },
  created() {
    this.loadData()
  },
  methods: {
    resolveImg(url) {
      return resolveAssetUrl(url) || 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534b55b7ab.jpeg'
    },

    isSellerReview(row) {
      return row && row.flag === 'seller'
    },

    async enrichReviewRows(reviews) {
      if (!reviews.length) return []

      return Promise.all(reviews.map(async review => {
        const row = { ...review }
        const sellerReview = this.isSellerReview(row)

        if (sellerReview) {
          row.reviewTypeLabel = '卖家评价买家'
        } else if (this.activeTab === 'received') {
          row.reviewTypeLabel = '买家评价商品'
        }

        if (row.relyId) {
          try {
            const opRes = await orderProductsApi.getOrderProductById(row.relyId)
            if (opRes.data.code === 0 && opRes.data.data) {
              const orderProduct = opRes.data.data
              row.productId = orderProduct.keyId
              row.orderId = orderProduct.orderId
              row.createImgUrl = orderProduct.imgUrl || row.createImgUrl
              row.prices = row.prices || orderProduct.price
              if (sellerReview) {
                row.keyName = orderProduct.name || row.keyName || '相关商品'
              } else if (!row.keyName) {
                row.keyName = orderProduct.name
              }
            }
          } catch (err) {
            console.warn('加载评价关联商品失败', err)
          }
        }

        if (sellerReview && !row.createImgUrl) {
          row.createImgUrl = row.createImgUrl || ''
        }

        if (this.activeTab === 'received' && sellerReview && !row.createImgUrl) {
          row.createImgUrl = row.reviewerAvatar
        }

        return row
      }))
    },

    onTabChange() {
      this.pagination.page = 1
      this.loadData()
    },

    loadData() {
      if (this.activeTab === 'sent') {
        this.loadSentReviews()
      } else {
        this.loadReceivedReviews()
      }
    },

    loadSentReviews() {
      this.loading = true
      const userId = auth.getUserId()
      const params = {
        createBy: userId,
        page: this.pagination.page,
        limit: this.pagination.limit
      }

      reviewApi.getReviewList(params)
        .then(async res => {
          if (res.data.code === 0) {
            const list = res.data.data || []
            this.tableData = await this.enrichReviewRows(list)
            this.pagination.total = res.data.total || 0
          } else {
            this.$message.error(res.data.msg || '加载失败')
          }
        })
        .catch(err => {
          console.error('加载失败', err)
          this.$message.error('网络错误，加载失败')
        })
        .finally(() => {
          this.loading = false
        })
    },

    async loadReceivedReviews() {
      this.loading = true
      const userId = auth.getUserId()
      if (!userId) {
        this.loading = false
        return
      }

      try {
        const user = auth.getUser()
        const isMerchant = user && String(user.userType) === '0'

        if (isMerchant) {
          await this.loadSellerReceivedReviews(userId)
        } else {
          await this.loadBuyerReceivedReviews(userId)
        }
      } catch (err) {
        console.error('加载收到的评价失败', err)
        this.$message.error('网络错误，加载失败')
      } finally {
        this.loading = false
      }
    },

    async loadSellerReceivedReviews(userId) {
      const productsRes = await productApi.getProductsList({
        createBy: userId,
        page: 1,
        limit: 200
      })
      if (productsRes.data.code !== 0) {
        this.$message.error(productsRes.data.msg || '加载商品失败')
        return
      }

      const products = productsRes.data.data || []
      if (!products.length) {
        this.tableData = []
        this.pagination.total = 0
        return
      }

      const reviewGroups = await Promise.all(
        products.map(async product => {
          const res = await reviewApi.ajaxReviewList({ keyId: product.id })
          if (res.data.code !== 0) return []
          return (res.data.data || [])
            .filter(review => String(review.createBy) !== String(userId))
            .map(review => ({
              ...review,
              keyId: product.id,
              keyName: product.name,
              prices: product.price,
              createImgUrl: product.imgUrl,
              createName: review.createName || '买家'
            }))
        })
      )

      const merged = reviewGroups.flat().sort((a, b) => (b.createTimes || 0) - (a.createTimes || 0))
      this.tableData = merged
      this.pagination.total = merged.length
    },

    async loadBuyerReceivedReviews(userId) {
      const res = await reviewApi.ajaxReviewList({ keyId: userId })
      if (res.data.code !== 0) {
        this.$message.error(res.data.msg || '加载失败')
        return
      }

      this.tableData = await this.enrichReviewRows((res.data.data || []).map(review => ({
        ...review,
        createName: review.createName || '卖家',
        reviewerAvatar: review.createImgUrl,
        reviewTypeLabel: '卖家评价买家'
      })))
      this.tableData = this.tableData.map(row => ({
        ...row,
        keyName: row.keyName || '相关订单商品'
      }))
      this.pagination.total = this.tableData.length
    },

    handleSizeChange(val) {
      this.pagination.limit = val
      this.pagination.page = 1
      this.loadData()
    },

    handleCurrentChange(val) {
      this.pagination.page = val
      this.loadData()
    },

    handleRowClick(row) {
      if (row.orderId) {
        this.$router.push(`/mine/orders/${row.orderId}`)
        return
      }

      const productId = row.productId || (!this.isSellerReview(row) ? row.keyId : null)
      if (productId) {
        this.$router.push(`/products/${productId}`)
        return
      }

      if (row.relyId) {
        orderProductsApi.getOrderProductById(row.relyId)
          .then(res => {
            if (res.data.code === 0 && res.data.data) {
              const data = res.data.data
              if (data.orderId) {
                this.$router.push(`/mine/orders/${data.orderId}`)
              } else if (data.keyId) {
                this.$router.push(`/products/${data.keyId}`)
              }
            } else {
              this.$message.info('暂无关联订单或商品')
            }
          })
          .catch(() => {
            this.$message.error('跳转失败')
          })
        return
      }

      this.$message.info('暂无关联订单或商品')
    },

    handleDelete(id) {
      this.$confirm('确定要删除该评价吗？删除后不可恢复！', '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        reviewApi.removeReview(id)
          .then(res => {
            if (res.data.code === 0) {
              this.$message.success('删除成功')
              if (this.tableData.length === 1 && this.pagination.page > 1) {
                this.pagination.page--
              }
              this.loadData()
            } else {
              this.$message.error(res.data.msg || '删除失败')
            }
          })
          .catch(err => {
            console.error('删除失败', err)
            this.$message.error('网络错误，删除失败')
          })
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.my-reviews {
  padding: 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.page-title {
  margin: 0;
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

.page-count {
  font-size: 14px;
  color: #909399;
  background: #f5f7fa;
  padding: 6px 16px;
  border-radius: 20px;
}

.table-card {
  border: none;
  border-radius: 12px;
}

.product-info-cell {
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.product-info-cell:hover {
  transform: translateX(4px);
}

.product-img-wrapper {
  flex-shrink: 0;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease;
}

.product-info-cell:hover .product-img-wrapper {
  transform: scale(1.05);
}

.product-img {
  width: 90px;
  height: 90px;
  object-fit: cover;
  display: block;
}

.product-detail {
  flex: 1;
}

.product-name {
  font-size: 15px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 4px;
}

.product-sub {
  font-size: 12px;
  color: #909399;
  margin-bottom: 6px;
}

.product-price {
  font-size: 18px;
  font-weight: 700;
  color: #f5576c;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.pagination-wrapper {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}

.pagination-wrapper >>> .el-pagination.is-background .el-pager li:not(.disabled).active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
</style>
