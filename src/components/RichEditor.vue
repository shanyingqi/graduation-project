<template>
  <div class="rich-editor-wrapper">
    <div class="editor-toolbar">
      <div class="toolbar-group">
        <button 
          type="button" 
          class="toolbar-btn"
          :class="{ active: activeFormats.bold }"
          @click="execCommand('bold')"
          title="加粗"
        >
          <b>B</b>
        </button>
        <button 
          type="button" 
          class="toolbar-btn"
          :class="{ active: activeFormats.italic }"
          @click="execCommand('italic')"
          title="斜体"
        >
          <i>I</i>
        </button>
        <button 
          type="button" 
          class="toolbar-btn"
          :class="{ active: activeFormats.underline }"
          @click="execCommand('underline')"
          title="下划线"
        >
          <u>U</u>
        </button>
        <button 
          type="button" 
          class="toolbar-btn"
          :class="{ active: activeFormats.strikeThrough }"
          @click="execCommand('strikeThrough')"
          title="删除线"
        >
          <s>S</s>
        </button>
      </div>

      <div class="toolbar-divider"></div>

      <div class="toolbar-group">
        <button 
          type="button" 
          class="toolbar-btn"
          @click="execCommand('justifyLeft')"
          title="左对齐"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="15" y2="12"></line>
            <line x1="3" y1="18" x2="18" y2="18"></line>
          </svg>
        </button>
        <button 
          type="button" 
          class="toolbar-btn"
          @click="execCommand('justifyCenter')"
          title="居中"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="4" y1="6" x2="20" y2="6"></line>
            <line x1="7" y1="12" x2="17" y2="12"></line>
            <line x1="5" y1="18" x2="19" y2="18"></line>
          </svg>
        </button>
        <button 
          type="button" 
          class="toolbar-btn"
          @click="execCommand('justifyRight')"
          title="右对齐"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="9" y1="12" x2="21" y2="12"></line>
            <line x1="6" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </div>

      <div class="toolbar-divider"></div>

      <div class="toolbar-group">
        <button 
          type="button" 
          class="toolbar-btn"
          @click="execCommand('insertOrderedList')"
          title="有序列表"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="10" y1="6" x2="21" y2="6"></line>
            <line x1="10" y1="12" x2="21" y2="12"></line>
            <line x1="10" y1="18" x2="21" y2="18"></line>
            <path d="M4 6h1v4"></path>
            <path d="M3 10h2"></path>
            <path d="M4 14h1v4"></path>
            <path d="M3 18h2"></path>
          </svg>
        </button>
        <button 
          type="button" 
          class="toolbar-btn"
          @click="execCommand('insertUnorderedList')"
          title="无序列表"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="9" y1="6" x2="20" y2="6"></line>
            <line x1="9" y1="12" x2="20" y2="12"></line>
            <line x1="9" y1="18" x2="20" y2="18"></line>
            <circle cx="4" cy="6" r="1" fill="currentColor"></circle>
            <circle cx="4" cy="12" r="1" fill="currentColor"></circle>
            <circle cx="4" cy="18" r="1" fill="currentColor"></circle>
          </svg>
        </button>
      </div>

      <div class="toolbar-divider"></div>

      <div class="toolbar-group">
        <button 
          type="button" 
          class="toolbar-btn toolbar-btn-primary"
          @click="triggerImageUpload"
          title="插入图片"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <circle cx="8.5" cy="8.5" r="1.5"></circle>
            <polyline points="21 15 16 10 5 21"></polyline>
          </svg>
          <span>图片</span>
        </button>
        <button 
          type="button" 
          class="toolbar-btn toolbar-btn-success"
          @click="insertTable"
          title="插入表格"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="3" y1="9" x2="21" y2="9"></line>
            <line x1="3" y1="15" x2="21" y2="15"></line>
            <line x1="9" y1="3" x2="9" y2="21"></line>
            <line x1="15" y1="3" x2="15" y2="21"></line>
          </svg>
          <span>表格</span>
        </button>
      </div>

      <div class="toolbar-divider"></div>

      <div class="toolbar-group toolbar-group-right">
        <button 
          type="button" 
          class="toolbar-btn toolbar-btn-danger"
          @click="clearContent"
          title="清空"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    </div>

    <div 
      ref="editor"
      class="editor-content"
      contenteditable="true"
      @input="handleInput"
      @mouseup="updateActiveFormats"
      @keyup="updateActiveFormats"
      @focus="isFocused = true"
      @blur="isFocused = false"
    ></div>

    <div class="editor-footer">
      <span class="footer-info">
        <i class="info-icon">ℹ️</i>
        支持图片上传和表格插入
      </span>
      <span class="word-count">{{ contentLength }} 字</span>
    </div>

    <input 
      type="file" 
      ref="fileInput"
      accept="image/*"
      style="display: none"
      @change="handleFileSelect"
    >
  </div>
</template>

<script>
export default {
  name: 'RichEditor',
  props: {
    value: {
      type: String,
      default: ''
    },
    placeholder: {
      type: String,
      default: '请输入内容...'
    }
  },
  data() {
    return {
      isFocused: false,
      activeFormats: {
        bold: false,
        italic: false,
        underline: false,
        strikeThrough: false
      }
    }
  },
  computed: {
    contentLength() {
      if (!this.$refs.editor) return 0
      return this.$refs.editor.innerText.length
    }
  },
  mounted() {
    if (this.$refs.editor && this.value) {
      this.$refs.editor.innerHTML = this.value
    }
  },
  watch: {
    value(newVal) {
      if (this.$refs.editor && this.$refs.editor.innerHTML !== newVal) {
        this.$refs.editor.innerHTML = newVal
      }
    }
  },
  methods: {
    execCommand(command, value = null) {
      document.execCommand(command, false, value)
      this.$refs.editor.focus()
      this.updateActiveFormats()
    },
    handleInput() {
      this.$emit('input', this.$refs.editor.innerHTML)
      this.$emit('change', this.$refs.editor.innerHTML)
    },
    updateActiveFormats() {
      this.activeFormats = {
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        strikeThrough: document.queryCommandState('strikeThrough')
      }
    },
    triggerImageUpload() {
      this.$refs.fileInput.click()
    },
    handleFileSelect(event) {
      const file = event.target.files[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (e) => {
          const imgHtml = `<img src="${e.target.result}" style="max-width: 100%; border-radius: 8px; margin: 10px 0; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">`
          this.insertHTMLAtCursor(imgHtml)
          this.$emit('image-upload', file)
        }
        reader.readAsDataURL(file)
      }
      event.target.value = ''
    },
    insertHTMLAtCursor(html) {
      const editor = this.$refs.editor
      editor.focus()
      if (document.execCommand) {
        document.execCommand('insertHTML', false, html)
      } else {
        const selection = window.getSelection()
        if (selection.rangeCount > 0) {
          const range = selection.getRangeAt(0)
          range.deleteContents()
          const temp = document.createElement('div')
          temp.innerHTML = html
          range.insertNode(temp.firstChild)
        } else {
          editor.innerHTML += html
        }
      }
      this.handleInput()
    },
    insertTable() {
      const tableHTML = `
        <table style="border-collapse: collapse; width: 100%; margin: 16px 0; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
          <thead>
            <tr style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
              <th style="border: 1px solid #e0e0e0; padding: 14px 16px; text-align: left; color: white; font-weight: 600;">标题1</th>
              <th style="border: 1px solid #e0e0e0; padding: 14px 16px; text-align: left; color: white; font-weight: 600;">标题2</th>
              <th style="border: 1px solid #e0e0e0; padding: 14px 16px; text-align: left; color: white; font-weight: 600;">标题3</th>
            </tr>
          </thead>
          <tbody>
            <tr style="background: #ffffff;">
              <td style="border: 1px solid #e0e0e0; padding: 12px 16px;">内容1</td>
              <td style="border: 1px solid #e0e0e0; padding: 12px 16px;">内容2</td>
              <td style="border: 1px solid #e0e0e0; padding: 12px 16px;">内容3</td>
            </tr>
            <tr style="background: #f8f9fa;">
              <td style="border: 1px solid #e0e0e0; padding: 12px 16px;">内容4</td>
              <td style="border: 1px solid #e0e0e0; padding: 12px 16px;">内容5</td>
              <td style="border: 1px solid #e0e0e0; padding: 12px 16px;">内容6</td>
            </tr>
          </tbody>
        </table>
      `
      this.insertHTMLAtCursor(tableHTML)
    },
    clearContent() {
      if (confirm('确定要清空内容吗？')) {
        this.$refs.editor.innerHTML = ''
        this.handleInput()
      }
    },
    getHTML() {
      return this.$refs.editor ? this.$refs.editor.innerHTML : ''
    },
    setHTML(html) {
      if (this.$refs.editor) {
        this.$refs.editor.innerHTML = html
        this.handleInput()
      }
    }
  }
}
</script>

<style scoped>
.rich-editor-wrapper {
  border: 2px solid #e5e7eb;
  border-radius: 16px;
  overflow: hidden;
  background: white;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.rich-editor-wrapper:hover {
  border-color: #667eea;
  box-shadow: 0 8px 30px rgba(102, 126, 234, 0.15);
}

.editor-toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 12px 16px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-bottom: 1px solid #e2e8f0;
  flex-wrap: wrap;
}

.toolbar-group {
  display: flex;
  align-items: center;
  gap: 2px;
}

.toolbar-group-right {
  margin-left: auto;
}

.toolbar-divider {
  width: 1px;
  height: 28px;
  background: #d1d5db;
  margin: 0 8px;
}

.toolbar-btn {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #475569;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  font-size: 14px;
  font-weight: 600;
}

.toolbar-btn:hover {
  background: #e0e7ff;
  color: #4f46e5;
  transform: translateY(-1px);
}

.toolbar-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.toolbar-btn-primary {
  width: auto;
  padding: 0 14px;
  gap: 6px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.toolbar-btn-primary:hover {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.toolbar-btn-success {
  width: auto;
  padding: 0 14px;
  gap: 6px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
}

.toolbar-btn-success:hover {
  background: linear-gradient(135deg, #059669 0%, #047857 100%);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
}

.toolbar-btn-danger {
  background: #fee2e2;
  color: #dc2626;
}

.toolbar-btn-danger:hover {
  background: #fecaca;
  color: #b91c1c;
}

.editor-content {
  min-height: 350px;
  padding: 24px;
  font-size: 15px;
  line-height: 1.8;
  color: #1e293b;
  outline: none;
}

.editor-content:focus {
  background: #fafafa;
}

.editor-content:empty:before {
  content: attr(placeholder);
  color: #94a3b8;
  pointer-events: none;
}

.editor-content img {
  max-width: 100%;
  border-radius: 8px;
  margin: 16px 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.editor-content table {
  border-collapse: collapse;
  width: 100%;
  margin: 20px 0;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.editor-content table th,
.editor-content table td {
  border: 1px solid #e2e8f0;
  padding: 14px 18px;
  text-align: left;
}

.editor-content table th {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-weight: 600;
}

.editor-content table tr:nth-child(even) {
  background: #f8fafc;
}

.editor-content table tr:hover {
  background: #f1f5f9;
}

.editor-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-top: 1px solid #e2e8f0;
}

.footer-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #64748b;
}

.info-icon {
  font-size: 16px;
}

.word-count {
  font-size: 13px;
  color: #475569;
  background: white;
  padding: 6px 16px;
  border-radius: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  font-weight: 500;
}
</style>
