<template>
  <div class="order-detail" v-loading="loading">
    <el-button icon="el-icon-arrow-left" @click="$router.back()">返回</el-button>
    <div class="detail-container" style="margin-top: 20px;" v-if="order">
      <h2 class="page-title">订单详情</h2>
      
      <div class="order-info-section">
        <h3 class="section-title">
          <i class="el-icon-document"></i>
          基本信息
        </h3>
        <div class="order-info">
          <div class="info-row">
            <div class="info-item">
              <span class="label">订单ID：</span>
              <span class="value">{{ order.id }}</span>
            </div>
            <div class="info-item">
              <span class="label">订单总价：</span>
              <span class="value price">¥{{ order.price }}</span>
            </div>
          </div>
          <div class="info-row">
            <div class="info-item">
              <span class="label">下单时间：</span>
              <span class="value">{{ order.createTimeStr }}</span>
            </div>
             <div class="info-item">
               <span class="label">订单状态：</span>
               <el-tag :type="getStatusType(order.state)">{{ orderTimeline.currentStatusText }}</el-tag>
             </div>
          </div>
        </div>
      </div>

      <div class="order-info-section order-timeline-section">
        <h3 class="section-title">
          <i class="el-icon-time"></i>
          订单进度
        </h3>
        <el-timeline>
          <el-timeline-item
            v-for="step in orderTimeline.steps"
            :key="step.key"
            :type="timelineItemType(step.status)"
            :icon="timelineIcon(step.status)"
            :color="step.status === 'wait' ? '#dcdfe6' : undefined"
          >
            <div class="timeline-step-title">{{ step.title }}</div>
            <p class="timeline-step-desc">{{ step.description }}</p>
          </el-timeline-item>
        </el-timeline>
        <el-alert
          v-if="orderTimeline.extraNote"
          :title="orderTimeline.extraNote"
          type="warning"
          :closable="false"
          show-icon
          class="timeline-extra"
        ></el-alert>

        <div v-if="stateLogTimeline.length > 0" class="state-log-section">
          <h4 class="state-log-title">状态变更记录</h4>
          <el-timeline>
            <el-timeline-item
              v-for="(log, index) in stateLogTimeline"
              :key="index"
              :timestamp="log.createTimeStr"
              :type="index === stateLogTimeline.length - 1 ? 'primary' : 'success'"
              placement="top"
            >
              {{ log.stateName || getStatusText(log.state) }}
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>

      <div class="order-info-section" v-if="order.address || order.tradeType">
        <h3 class="section-title">
          <i class="el-icon-location-outline"></i>
          配送信息
        </h3>
        <div class="order-info">
          <div class="info-item full-width">
            <span class="label">收货地址：</span>
            <span class="value">{{ order.address || '未填写' }}</span>
          </div>
          <div class="info-row">
            <div class="info-item">
              <span class="label">取货方式：</span>
              <el-tag :type="getTradeTypeTag(order.payType)" size="small">
                {{ order.payType || '未选择' }}
              </el-tag>
            </div>
            <div class="info-item">
              <span class="label">联系人：</span>
              <span class="value">{{ order.contactName || '未填写' }}</span>
            </div>
          </div>
           <div class="info-item" v-if="order.contactPhone">
             <span class="label">联系电话：</span>
             <span class="value">{{ order.contactPhone }}</span>
           </div>
          <div class="info-item full-width" v-if="order.remark">
            <span class="label">订单备注：</span>
            <span class="value remark-text">{{ order.remark }}</span>
          </div>
        </div>
      </div>

      <h3 class="section-title">
        <i class="el-icon-goods"></i>
        商品列表
      </h3>
       <el-table :data="orderItems" style="width: 100%" class="items-table">
        <el-table-column label="商品信息" width="400">
          <template slot-scope="scope">
            <div class="product-info-cell">
              <img :src="resolveImg(scope.row.imgUrl)" class="product-img">
              <div class="product-detail">
                <div class="product-name">{{ scope.row.name }}</div>
                <div class="product-price">数量：{{ scope.row.num }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="价格" width="150">
          <template slot-scope="scope">
            <span class="subtotal">¥{{ scope.row.price }}</span>
          </template>
        </el-table-column>
          <el-table-column label="买家评价" min-width="200" show-overflow-tooltip>
            <template slot-scope="scope">
              <span v-if="scope.row.buyerReview">{{ scope.row.buyerReview.remark }}</span>
              <span v-else class="review-empty">暂无</span>
            </template>
          </el-table-column>
          <el-table-column label="卖家评价" min-width="200" show-overflow-tooltip>
            <template slot-scope="scope">
              <span v-if="scope.row.sellerReview">{{ scope.row.sellerReview.remark }}</span>
              <span v-else class="review-empty">暂无</span>
            </template>
          </el-table-column>
           <el-table-column label="操作" width="160">
             <template slot-scope="scope">
               <el-button
                 v-if="canReviewOrder && isBuyer && !hasBuyerReview(scope.row)"
                 type="primary"
                 size="small"
                 @click="showReviewDialog(scope.row, 'buyer')"
               >评价商品</el-button>
               <el-button
                 v-if="canReviewOrder && isSeller && !hasSellerReview(scope.row)"
                 type="warning"
                 size="small"
                 @click="showReviewDialog(scope.row, 'seller')"
               >评价买家</el-button>
               <span v-if="isBuyer && hasBuyerReview(scope.row)" class="reviewed-tip">已评价商品</span>
               <span v-if="isSeller && hasSellerReview(scope.row)" class="reviewed-tip">已评价买家</span>
             </template>
           </el-table-column>
       </el-table>

       <div class="pagination-wrapper" v-if="orderItems.length > 0">
         <el-pagination
           @size-change="handleSizeChange"
           @current-change="handleCurrentChange"
           :current-page="pagination.page"
           :page-sizes="[10, 20, 50, 100]"
           :page-size="pagination.limit"
           layout="total, sizes, prev, pager, next, jumper"
           :total="pagination.total"
         ></el-pagination>
       </div>
     </div>

     <el-dialog :title="reviewDialogTitle" :visible.sync="reviewDialogVisible" width="500px" class="review-dialog">
       <el-form :model="reviewForm" :rules="reviewRules" ref="reviewForm" label-width="90px">
         <el-form-item label="商品名称">
           <span>{{ currentProduct ? currentProduct.name : '' }}</span>
         </el-form-item>
         <el-form-item v-if="reviewTarget === 'seller'" label="评价对象">
           <span>{{ order.contactName || '买家' }}</span>
         </el-form-item>
         <el-form-item label="评论内容" prop="remark">
           <el-input v-model="reviewForm.remark" type="textarea" :rows="4" placeholder="请输入评价内容（10-50个字符）" maxlength="50" show-word-limit></el-input>
         </el-form-item>
       </el-form>
       <span slot="footer" class="dialog-footer">
         <el-button @click="reviewDialogVisible = false">取消</el-button>
         <el-button type="primary" @click="submitReview">保存</el-button>
       </span>
     </el-dialog>
  </div>
</template>

<script>
import orderApi from '@/api/orders'
import orderProductsApi from '@/api/orderProducts'
import reviewsApi from '@/api/reviews'
import auth from '@/utils/auth'
import { resolveAssetUrl } from '@/utils/url'
import { buildOrderTimeline, getOrderStatusText, timelineItemType } from '@/utils/orderStatus'

export default {
  name: 'OrderDetail',
  data() {
    const validateRemark = (rule, value, callback) => {
      if (!value || !value.trim()) {
        callback(new Error('请输入评论内容'))
      } else if (value.length < 10 || value.length > 50) {
        callback(new Error('评论内容长度在 10 到 50 个字符之间'))
      } else {
        callback()
      }
    }
    return {
      order: null,
      orderItems: [],
      loading: false,
      reviewDialogVisible: false,
      reviewTarget: 'buyer',
      currentProduct: null,
      reviewForm: {
        remark: ''
      },
      reviewRules: {
        remark: [
          { required: true, validator: validateRemark, trigger: 'blur' }
        ]
      },
      pagination: {
        page: 1,
        limit: 10,
        total: 0
      }
    }
  },
  computed: {
    isBuyer() {
      if (!this.order) return false
      return String(auth.getUserId()) === String(this.order.createBy)
    },
    isSeller() {
      if (!this.order) return false
      return String(auth.getUserId()) === String(this.order.merchantId)
    },
    reviewDialogTitle() {
      return this.reviewTarget === 'seller' ? '评价买家' : '评价商品'
    },
    canReviewOrder() {
      return this.order && (this.order.state === '4' || this.order.state === '8')
    },
    orderTimeline() {
      if (!this.order) {
        return buildOrderTimeline('')
      }
      return buildOrderTimeline(this.order.state)
    },
    stateLogTimeline() {
      if (!this.order || !Array.isArray(this.order.stateLogs)) {
        return []
      }
      return this.order.stateLogs
    }
  },
  created() {
    this.loadOrderDetail()
  },
  methods: {
    resolveImg(url) {
      return resolveAssetUrl(url) || 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534b55b7ab.jpeg'
    },
    timelineItemType,
    timelineIcon(status) {
      if (status === 'finish') return 'el-icon-check'
      if (status === 'process') return 'el-icon-loading'
      if (status === 'warning') return 'el-icon-warning'
      return 'el-icon-time'
    },
    async loadOrderDetail() {
      const id = this.$route.params.id
      this.loading = true
      try {
        const [orderRes, productsRes] = await Promise.all([
          orderApi.getOrderById(id),
          orderProductsApi.getOrderProductsList({
            orderId: id,
            page: this.pagination.page,
            limit: this.pagination.limit
          })
        ])

        if (orderRes.data.code === 0) {
          this.order = orderRes.data.data
        }

        if (productsRes.data.code === 0) {
          this.orderItems = productsRes.data.data || []
          this.pagination.total = productsRes.data.total || 0
          await this.attachReviewsToOrderItems()
        }
      } catch (err) {
        console.error('获取详情失败', err)
        this.$message.error('网络错误，获取详情失败')
      } finally {
        this.loading = false
      }
    },

    handleSizeChange(val) {
      this.pagination.limit = val
      this.pagination.page = 1
      this.loadOrderDetail()
    },

    handleCurrentChange(val) {
      this.pagination.page = val
      this.loadOrderDetail()
    },
    hasBuyerReview(item) {
      return String(item.state) === '1' || !!item.buyerReview
    },
    hasSellerReview(item) {
      return !!item.sellerReview
    },
    async attachReviewsToOrderItems() {
      if (!this.orderItems.length || !this.order) return

      const buyerId = this.order.createBy
      const merchantId = this.order.merchantId
      const productKeyIds = [...new Set(this.orderItems.map(item => item.keyId).filter(Boolean))]

      try {
        const productReviewGroups = await Promise.all(
          productKeyIds.map(async keyId => {
            const res = await reviewsApi.ajaxReviewList({ keyId })
            return res.data.code === 0 ? (res.data.data || []) : []
          })
        )
        const productReviews = productReviewGroups.flat()

        let buyerTargetReviews = []
        if (buyerId) {
          const buyerRes = await reviewsApi.ajaxReviewList({ keyId: buyerId })
          if (buyerRes.data.code === 0) {
            buyerTargetReviews = buyerRes.data.data || []
          }
        }

        this.orderItems = this.orderItems.map(item => {
          const buyerReview = productReviews.find(review =>
            String(review.relyId) === String(item.id) &&
            String(review.createBy) === String(buyerId)
          ) || null

          const sellerReview = buyerTargetReviews.find(review =>
            String(review.relyId) === String(item.id) &&
            String(review.createBy) === String(merchantId)
          ) || null

          return {
            ...item,
            buyerReview,
            sellerReview,
            review: buyerReview
          }
        })
      } catch (err) {
        console.warn('加载订单评价失败', err)
      }
    },
    showReviewDialog(product, target = 'buyer') {
      if (target === 'buyer' && this.hasBuyerReview(product)) {
        this.$message.info('该商品已评价，不可重复评价')
        return
      }
      if (target === 'seller' && this.hasSellerReview(product)) {
        this.$message.info('您已评价该买家，不可重复评价')
        return
      }
      this.reviewTarget = target
      this.currentProduct = product
      this.reviewForm.remark = ''
      this.reviewDialogVisible = true
      if (this.$refs.reviewForm) {
        this.$refs.reviewForm.clearValidate()
      }
    },
    getStatusText(state) {
      return getOrderStatusText(state)
    },
    getStatusType(state) {
      const typeMap = {
        0: 'info',
        1: 'warning',
        2: 'danger',
        3: 'info',
        4: 'primary',
        5: 'warning',
        6: 'warning',
        7: 'danger',
        8: 'success',
        9: 'info',
        10: 'info'
      }
      return typeMap[state] || 'info'
    },
    getTradeTypeTag(type) {
      const typeMap = {
        '快递': 'success',
        '校内面交': 'primary',
        '自取': 'warning'
      }
      return typeMap[type] || 'info'
    },
    submitReview() {
      const isSellerReview = this.reviewTarget === 'seller'
      if (isSellerReview && this.hasSellerReview(this.currentProduct)) {
        this.$message.warning('您已评价该买家，不可重复评价')
        return
      }
      if (!isSellerReview && this.hasBuyerReview(this.currentProduct)) {
        this.$message.warning('该商品已评价，不可重复评价')
        return
      }
      this.$refs.reviewForm.validate((valid) => {
        if (valid) {
          const userDO = auth.getUser()
          const userId = userDO ? userDO.userId : 0
          const reviewData = {
            keyId: isSellerReview ? this.order.createBy : this.currentProduct.keyId,
            relyId: this.currentProduct.id,
            createBy: userId,
            remark: this.reviewForm.remark,
            flag: isSellerReview ? 'seller' : 'buyer'
          }
          
          reviewsApi.saveReview(reviewData)
            .then(res => {
              if (res.data.code === 0) {
                this.$message.success(isSellerReview ? '评价买家成功' : '评价商品成功')
                this.reviewDialogVisible = false
                this.loadOrderDetail()
              } else {
                this.$message.error(res.data.msg || '评价失败')
              }
            })
            .catch(err => {
              console.error('评价失败', err)
              this.$message.error('网络错误，评价失败')
            })
        }
      })
    }
  }
}
</script>

<style scoped>
.order-detail {
  padding: 24px;
}

.detail-container {
  background: #fff;
  padding: 40px;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
}

.page-title {
  margin: 0 0 30px 0;
  font-size: 26px;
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

.order-info-section {
  margin-bottom: 30px;
}

.order-timeline-section {
  padding: 0 4px;
}

.timeline-step-title {
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.timeline-step-desc {
  margin: 0;
  font-size: 13px;
  color: #909399;
}

.timeline-extra {
  margin-top: 12px;
}

.state-log-section {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px dashed #e8e8e8;
}

.state-log-title {
  margin: 0 0 16px;
  font-size: 15px;
  font-weight: 600;
  color: #606266;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a2e;
  margin: 0 0 20px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section.section-title i {
  color: #667eea;
}

.order-info {
  background: linear-gradient(135deg, #f8f9fa 0%, #f1f5f9 100%);
  padding: 24px;
  border-radius: 12px;
}

.info-row {
  display: flex;
  gap: 40px;
  margin-bottom: 16px;
}

.info.row:last-child {
  margin-bottom: 0;
}

.info-item {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
}

.info-item.full-width {
  flex: 1 1 100%;
}

.label {
  color: #64748b;
  font-weight: 500;
  flex-shrink: 0;
}

.value {
  color: #1a1a2e;
  font-weight: 500;
}

.value.price {
  font-size: 22px;
  font-weight: 700;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.remark-text {
  color: #64748b;
  font-style: italic;
}

.items-table {
  border-radius: 12px;
  overflow: hidden;
}

.product-info-cell {
  display: flex;
  align-items: center;
  gap: 16px;
}

.product-img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.product-detail {
  flex: 1;
}

.product-name {
  font-size: 15px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 6px;
}

.product-price {
  font-size: 14px;
  color: #64748b;
}

.subtotal {
  font-size: 18px;
  font-weight: 700;
  color: #f5576c;
}

.review-empty {
  color: #c0c4cc;
}

.reviewed-tip {
  font-size: 13px;
  color: #909399;
}

.review-dialog >>> .el-dialog__header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px 24px;
}

.review-dialog >>> .el-dialog__title {
  color: white;
  font-size: 18px;
  font-weight: 600;
}

.review-dialog >>> .el-dialog__headerbtn .el-dialog__close {
  color: white;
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
