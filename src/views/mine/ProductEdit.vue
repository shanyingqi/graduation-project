<template>
  <div class="product-edit">
    <h2 class="page-title">{{ isEdit ? '编辑商品' : '新增商品' }}</h2>
    <el-card class="form-card" shadow="never">
      <el-form :model="form" :rules="rules" ref="form" label-width="120px">
        <el-form-item label="商品图片" prop="imgUrl" required>
          <div class="image-upload-container" @click="triggerImageUpload">
            <div v-if="form.imgUrl" class="image-preview">
              <img :src="getImageUrl(form.imgUrl)" class="product-image">
              <div class="image-overlay">
                <i class="el-icon-camera"></i>
                <span>点击更换图片</span>
              </div>
              <el-button type="danger" size="small" icon="el-icon-delete" class="delete-btn"
                @click.stop="handleDeleteImage">删除</el-button>
            </div>
            <div v-else class="image-placeholder">
              <i class="el-icon-plus image-uploader-icon"></i>
              <span>点击上传图片</span>
            </div>
            <input type="file" ref="imageInput" accept="image/*" style="display: none" @change="handleImageChange">
          </div>
        </el-form-item>

        <el-form-item label="商品类型" prop="typeId" required>
          <el-select v-model="form.typeId" placeholder="请选择商品类型" style="width: 100%;">
            <el-option v-for="type in types" :key="type.id" :label="type.name" :value="type.id"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="商品名称" prop="name" required>
          <el-input v-model="form.name" placeholder="请输入商品名称" maxlength="100" show-word-limit></el-input>
        </el-form-item>

        <el-form-item label="商品备注" prop="remark" required>
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入商品备注" maxlength="200"
            show-word-limit></el-input>
        </el-form-item>

        <el-form-item label="商品详情" prop="content" required>
          <WangEditor v-model="form.content" placeholder="请输入商品详细描述，支持图片和表格..." @image-upload="onEditorImageUpload">
          </WangEditor>
        </el-form-item>

        <el-form-item label="商品价格" prop="price" required>
          <el-input v-model="form.price" placeholder="请输入商品价格" type="number" :min="0.01" :precision="2">
            <template slot="prepend">¥</template>
          </el-input>
        </el-form-item>

        <el-form-item label="原价" prop="oldPrice">
          <el-input v-model="form.oldPrice" placeholder="请输入原价（选填）" type="number" :min="0" :precision="2">
            <template slot="prepend">¥</template>
          </el-input>
          <div class="form-tip">填写原价后，会自动计算折扣信息</div>
        </el-form-item>

        <el-form-item label="数量" prop="num">
          <el-input-number v-model="form.num" :min="1" :max="999999" style="width: 200px;"
            controls-position="right"></el-input-number>
          <span class="unit-text">件</span>
        </el-form-item>

        <el-form-item v-if="isEdit" label="上架状态">
          <el-tag :type="shelfTagType(form.state)">{{ shelfText(form.state) }}</el-tag>
          <span class="status-hint">上下架请在「我的商品」中操作（须审核通过）</span>
        </el-form-item>

        <el-form-item v-if="isEdit" label="审核状态">
          <el-tag :type="auditTagType(form.auditState)">{{ auditText(form.auditState) }}</el-tag>
          <span v-if="form.auditRemark" class="status-hint">说明：{{ form.auditRemark }}</span>
        </el-form-item>

        <el-form-item v-if="!isEdit">
          <div class="status-hint block-hint">
            新建商品保存为草稿；提交审核通过后可于「我的商品」中上架。
          </div>
        </el-form-item>

        <el-form-item class="form-buttons">
          <el-button type="primary" size="large" :loading="submitting" @click="submitForm(false)">
            <i class="el-icon-check"></i> {{ isEdit ? '保存修改' : '保存草稿' }}
          </el-button>
          <el-button
            v-if="canSubmitAudit"
            type="warning"
            size="large"
            :loading="submitting"
            @click="submitForm(true)"
          >
            <i class="el-icon-s-promotion"></i> {{ isEdit ? '保存并提交审核' : '保存并提交审核' }}
          </el-button>
          <el-button size="large" @click="$router.back()">
            <i class="el-icon-close"></i> 取消返回
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import WangEditor from '@/components/WangEditor.vue'
import productApi from '@/api/products'
import typeApi from '@/api/types'
import auth from '@/utils/auth'
import { loadManageProductById } from '@/utils/productManage'

export default {
  name: 'ProductEdit',
  components: {
    WangEditor
  },
  data() {
    return {
      isEdit: false,
      submitting: false,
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
        num: 1000,
        state: '0',
        auditState: '',
        auditRemark: ''
      },
      rules: {
        imgUrl: [{ required: true, message: '请上传商品图片', trigger: 'change' }],
        typeId: [{ required: true, message: '请选择商品类型', trigger: 'change' }],
        name: [
          { required: true, message: '请输入商品名称', trigger: 'blur' },
          { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
        ],
        remark: [
          { required: true, message: '请输入商品备注', trigger: 'blur' },
          { max: 200, message: '长度不能超过 200 个字符', trigger: 'blur' }
        ],
        content: [
          { required: true, message: '请输入商品详情', trigger: 'blur' }
        ],
        price: [
          { required: true, message: '请输入商品价格', trigger: 'blur' }
        ]
      }
    }
  },
  computed: {
    canSubmitAudit() {
      if (this.form.state === '3') return false
      const audit = String(this.form.auditState ?? '')
      if (audit === '0') return false
      if (audit === '1') return false
      return true
    }
  },
  created() {
    this.loadTypes()
    const id = this.$route.params.id
    if (id) {
      this.isEdit = true
      this.loadProductDetail(id)
    }
  },
  methods: {
    shelfText(state) {
      const map = { 0: '草稿', 1: '已上线', 2: '已下线', 3: '已售出' }
      return map[String(state)] || '未知'
    },
    shelfTagType(state) {
      const map = { 0: 'info', 1: 'success', 2: 'warning', 3: 'danger' }
      return map[String(state)] || 'info'
    },
    auditText(auditState) {
      const map = { 0: '待审核', 1: '已通过', 2: '已驳回' }
      const key = auditState === null || auditState === undefined || auditState === '' ? '' : String(auditState)
      if (key === '') return '未提交审核'
      return map[key] || '未提交审核'
    },
    auditTagType(auditState) {
      const map = { 0: 'warning', 1: 'success', 2: 'danger' }
      const key = auditState === null || auditState === undefined || auditState === '' ? '' : String(auditState)
      if (key === '') return 'info'
      return map[key] || 'info'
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

    async loadProductDetail(id) {
      try {
        const data = await loadManageProductById(id)
        this.form = {
          ...this.form,
          ...data,
          state: String(data.state ?? '0'),
          auditState: data.auditState != null ? String(data.auditState) : '',
          auditRemark: data.auditRemark || ''
        }
      } catch (err) {
        console.error('加载商品详情失败', err)
        this.$message.error(err.message || '加载失败')
        this.$router.back()
      }
    },

    getImageUrl(url) {
      if (!url) return ''
      if (url.startsWith('http')) return url
      return `${import.meta.env.VITE_ASSET_BASE_URL || ''}${url}`
    },

    triggerImageUpload() {
      this.$refs.imageInput.click()
    },

    async handleImageChange(event) {
      const file = event.target.files[0]
      if (!file) return

      if (!file.type.startsWith('image/')) {
        this.$message.error('请上传图片文件')
        return
      }

      if (file.size > 5 * 1024 * 1024) {
        this.$message.error('图片大小不能超过 5MB')
        return
      }

      try {
        const res = await productApi.uploadImage(file)
        if (res.data.code === 0) {
          this.form.imgUrl = res.data.fileName
          this.$message.success('图片上传成功')
        } else {
          this.$message.error(res.data.msg || '图片上传失败')
        }
      } catch (err) {
        console.error('图片上传失败', err)
        this.$message.error('网络错误，上传失败')
      }

      event.target.value = ''
    },

    handleDeleteImage() {
      this.$confirm('确定要删除商品图片吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.form.imgUrl = ''
        this.$message.success('图片已删除')
      }).catch(() => { })
    },

    onEditorImageUpload(file) {
      console.log('富文本编辑器图片上传:', file)
      this.$message.info('请在富文本编辑器中上传图片')
    },

    buildSubmitPayload(withAudit) {
      const userDO = auth.getUser()
      const payload = {
        id: this.form.id,
        imgUrl: this.form.imgUrl,
        typeId: this.form.typeId,
        name: this.form.name,
        remark: this.form.remark,
        content: this.form.content,
        price: this.form.price,
        oldPrice: this.form.oldPrice,
        num: this.form.num,
        createBy: userDO ? userDO.userId : 0
      }
      if (withAudit) {
        payload.state = '2'
        payload.auditState = '0'
        payload.auditRemark = ''
      } else if (this.isEdit) {
        payload.state = this.form.state
        payload.auditState = this.form.auditState
        payload.auditRemark = this.form.auditRemark
      } else {
        payload.state = '0'
        payload.auditState = ''
        payload.auditRemark = ''
      }
      return payload
    },

    submitForm(withAudit) {
      if (!this.form.content || this.form.content === '<p><br></p>') {
        this.$message.error('请输入商品详情')
        return
      }
      if (withAudit && !this.canSubmitAudit) {
        this.$message.warning('当前状态不可提交审核')
        return
      }

      this.$refs.form.validate((valid) => {
        if (!valid) return false

        const confirmMsg = withAudit
          ? '保存后将提交管理员审核，通过后方可上架'
          : null
        const doSave = () => {
          this.submitting = true
          const submitData = this.buildSubmitPayload(withAudit)
          const apiCall = this.isEdit
            ? productApi.updateProduct(submitData)
            : productApi.saveProduct(submitData)

          apiCall
            .then(res => {
              if (res.data.code === 0) {
                const msg = withAudit
                  ? '已保存并提交审核，请等待管理员处理'
                  : (this.isEdit ? '修改成功' : '草稿已保存')
                this.$message.success(msg)
                setTimeout(() => this.$router.back(), 1200)
              } else {
                this.$message.error(res.data.msg || '保存失败')
              }
            })
            .catch(err => {
              console.error('保存失败', err)
              this.$message.error('网络错误，保存失败')
            })
            .finally(() => {
              this.submitting = false
            })
        }

        if (withAudit) {
          this.$confirm(confirmMsg, '提交审核', {
            confirmButtonText: '提交',
            cancelButtonText: '取消',
            type: 'info'
          }).then(doSave).catch(() => {})
        } else {
          doSave()
        }
      })
    }
  }
}
</script>

<style scoped>
.product-edit {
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

.form-card {
  border: none;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
}

.image-upload-container {
  width: 220px;
  height: 220px;
  cursor: pointer;
  position: relative;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.image-upload-container:hover {
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
  transform: translateY(-2px);
}

.image-preview {
  width: 100%;
  height: 100%;
  position: relative;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.9) 0%, rgba(118, 75, 162, 0.9) 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  opacity: 0;
  transition: all 0.3s ease;
}

.image-preview:hover .image-overlay {
  opacity: 1;
}

.image-overlay i {
  font-size: 36px;
  margin-bottom: 10px;
}

.delete-btn {
  position: absolute;
  bottom: 12px;
  right: 12px;
  z-index: 2;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  border: 2px dashed #667eea;
  background: linear-gradient(135deg, #f0f4ff 0%, #e8ecff 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #667eea;
  transition: all 0.3s ease;
}

.image-placeholder:hover {
  border-color: #764ba2;
  background: linear-gradient(135deg, #e8ecff 0%, #e0e6ff 100%);
}

.image-uploader-icon {
  font-size: 48px;
  margin-bottom: 10px;
}

.form-tip {
  margin-top: 8px;
  font-size: 13px;
  color: #909399;
}

.unit-text {
  margin-left: 12px;
  color: #606266;
}

.form-buttons {
  margin-top: 32px;
  text-align: center;
}

.form-buttons .el-button {
  min-width: 160px;
  height: 48px;
  font-size: 16px;
  border-radius: 24px;
  font-weight: 500;
  transition: all 0.3s ease;
  margin: 0 12px;
}

.form-buttons .el-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.form-buttons .el-button--primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.status-hint {
  margin-left: 12px;
  font-size: 13px;
  color: #909399;
}

.block-hint {
  margin-left: 0;
  line-height: 1.6;
}
</style>
