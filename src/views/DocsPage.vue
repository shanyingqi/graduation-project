<template>
  <div class="docs-page">
    <div class="docs-card">
      <div class="docs-header">
        <h1 class="docs-title">{{ docConfig.title }}</h1>
        <p class="docs-subtitle">{{ docConfig.subtitle }}</p>
      </div>

      <div class="docs-content">
        <section v-for="(section, idx) in docConfig.sections" :key="idx" class="docs-section">
          <h3>{{ section.heading }}</h3>
          <p v-for="(paragraph, pIdx) in section.paragraphs" :key="pIdx">
            {{ paragraph }}
          </p>
        </section>
      </div>

      <div class="docs-footer">
        <el-button type="primary" @click="$router.push('/home')">返回首页</el-button>
        <el-button @click="$router.back()">返回上一页</el-button>
      </div>
    </div>
  </div>
</template>

<script>
const DOCS_MAP = {
  buying: {
    title: '购买指南',
    subtitle: '帮助你快速、安全地完成商品购买流程',
    sections: [
      {
        heading: '下单前',
        paragraphs: [
          '建议先查看商品详情、图片和商家信息，确认价格、成色与数量。',
          '如有疑问，可通过咨询功能先与商家沟通后再下单。'
        ]
      },
      {
        heading: '下单与收货',
        paragraphs: [
          '确认商品后可加入购物车并提交订单，按页面提示完成交易。',
          '收货时请第一时间检查商品状态，如有问题及时联系商家处理。'
        ]
      }
    ]
  },
  selling: {
    title: '出售指南',
    subtitle: '规范发布商品信息，提高成交效率',
    sections: [
      {
        heading: '发布建议',
        paragraphs: [
          '上传清晰真实的商品图片，填写完整标题、价格和说明。',
          '建议如实描述成色、使用痕迹和配件情况，减少交易纠纷。'
        ]
      },
      {
        heading: '交易建议',
        paragraphs: [
          '及时回复咨询信息，确认订单后尽快安排交付。',
          '请遵守平台规则，文明沟通，维护良好交易环境。'
        ]
      }
    ]
  },
  rules: {
    title: '交易规则',
    subtitle: '共同维护安全、诚信、有序的校园交易环境',
    sections: [
      {
        heading: '基本原则',
        paragraphs: [
          '禁止发布违法、侵权、欺诈等违规商品信息。',
          '交易双方需对发布内容真实性负责，不得恶意误导。'
        ]
      },
      {
        heading: '违规处理',
        paragraphs: [
          '平台有权对违规内容进行下架、限制发布或封禁账号处理。',
          '如存在争议，建议保留沟通记录并联系平台客服协助处理。'
        ]
      }
    ]
  },
  faq: {
    title: '常见问题',
    subtitle: '你可能关心的高频问题汇总',
    sections: [
      {
        heading: '账号相关',
        paragraphs: [
          '忘记密码请先通过登录页入口找回，或联系平台管理员协助处理。',
          '建议定期修改密码，避免与其他平台使用同一密码。'
        ]
      },
      {
        heading: '交易相关',
        paragraphs: [
          '若订单状态异常，请先刷新页面并查看订单详情。',
          '如仍无法解决，可在咨询记录中联系商家或反馈给平台。'
        ]
      }
    ]
  },
  contact: {
    title: '联系客服',
    subtitle: '遇到问题时可通过以下方式联系平台',
    sections: [
      {
        heading: '联系方式',
        paragraphs: [
          '客服电话：400-123-4567（工作日 9:00 - 21:00）',
          '客服邮箱：support@example.com'
        ]
      },
      {
        heading: '反馈建议',
        paragraphs: [
          '提交问题时请尽量附上页面截图、操作步骤和时间，方便快速定位。',
          '我们会在收到反馈后尽快处理并回复。'
        ]
      }
    ]
  },
  agreement: {
    title: '用户协议',
    subtitle: '校园二手物品交易平台服务条款',
    sections: [
      {
        heading: '一、协议的接受',
        paragraphs: [
          '欢迎使用校园二手物品交易平台（以下简称「本平台」）。在注册、登录或使用本平台服务前，请你仔细阅读并充分理解本协议全部内容。',
          '你点击「同意」或完成注册，即表示你已阅读并同意接受本协议约束。若你不同意本协议，请停止使用本平台服务。'
        ]
      },
      {
        heading: '二、账号注册与管理',
        paragraphs: [
          '你应使用真实、准确、完整的个人信息完成注册，并对账号及密码的安全负责。',
          '不得冒用他人身份注册账号，不得将账号转让、出借或与他人共享。',
          '如发现账号被盗用或存在安全风险，请及时修改密码并联系平台管理员。'
        ]
      },
      {
        heading: '三、平台服务说明',
        paragraphs: [
          '本平台为校园用户提供二手物品信息发布、浏览、咨询及交易撮合服务。',
          '平台仅提供信息展示与交流渠道，不直接参与线下交易过程，不对交易双方线下行为承担担保责任。',
          '平台有权根据运营需要调整功能、规则及服务内容，并在页面公示后生效。'
        ]
      },
      {
        heading: '四、用户行为规范',
        paragraphs: [
          '发布商品信息应真实、合法，不得发布违禁品、侵权商品或虚假误导性内容。',
          '交易过程中应文明沟通、诚信履约，不得进行欺诈、骚扰或其他违法违规行为。',
          '禁止利用本平台从事任何危害网络安全、扰乱平台秩序的活动。'
        ]
      },
      {
        heading: '五、违规处理',
        paragraphs: [
          '对于违反本协议或平台规则的行为，平台有权采取警告、下架商品、限制功能、暂停或封禁账号等措施。',
          '因用户违规行为给平台或第三方造成损失的，用户应承担相应法律责任。'
        ]
      },
      {
        heading: '六、其他',
        paragraphs: [
          '本协议的解释与适用以中华人民共和国法律为准。',
          '如对本协议有任何疑问，可通过平台「联系客服」页面与我们取得联系。'
        ]
      }
    ]
  },
  privacy: {
    title: '隐私政策',
    subtitle: '我们如何收集、使用和保护你的个人信息',
    sections: [
      {
        heading: '一、信息收集范围',
        paragraphs: [
          '为提供注册、登录、交易及客服服务，我们可能收集你的账号名、姓名、邮箱、手机号、现居住地、身份证号等信息。',
          '你在使用平台过程中产生的浏览记录、发布内容、咨询消息、订单信息等，也可能被记录用于提供服务。',
          '我们不会收集与服务无关的敏感信息，法律法规另有规定的除外。'
        ]
      },
      {
        heading: '二、信息使用目的',
        paragraphs: [
          '用于账号注册与身份验证、找回密码、交易沟通及订单处理。',
          '用于保障平台安全、排查故障、改进产品体验及统计分析（统计数据已去标识化处理）。',
          '在获得你同意或法律法规允许的情况下，用于向你发送与服务相关的通知。'
        ]
      },
      {
        heading: '三、信息存储与保护',
        paragraphs: [
          '我们采取合理的技术和管理措施保护你的个人信息，防止未经授权的访问、泄露或篡改。',
          '你的个人信息存储在中华人民共和国境内，保存期限为实现目的所必需的最短时间，法律法规另有规定的除外。',
          '尽管我们已尽力采取安全措施，互联网传输仍无法保证绝对安全，请你妥善保管账号密码。'
        ]
      },
      {
        heading: '四、信息共享与披露',
        paragraphs: [
          '未经你同意，我们不会向第三方出售或出租你的个人信息。',
          '在以下情形中，我们可能依法共享或披露信息：遵守法律法规要求、配合司法机关调查、保护平台及用户合法权益所必需等。',
          '交易过程中，你的部分公开信息（如昵称、联系方式等）可能对交易相对方可见，以便完成沟通与交付。'
        ]
      },
      {
        heading: '五、你的权利',
        paragraphs: [
          '你有权查询、更正个人资料，可在「个人中心」自行修改或联系客服协助处理。',
          '你有权注销账号；注销后我们将停止收集并使用你的信息，法律法规要求保留的除外。',
          '如对个人信息处理有疑问或投诉，可通过平台客服渠道联系我们。'
        ]
      },
      {
        heading: '六、政策更新',
        paragraphs: [
          '我们可能适时修订本隐私政策，修订后将在平台页面公示。',
          '若你继续使用本平台服务，即视为接受更新后的隐私政策。'
        ]
      }
    ]
  },
  disclaimer: {
    title: '免责声明',
    subtitle: '平台责任边界说明',
    sections: [
      {
        heading: '平台定位',
        paragraphs: [
          '平台提供信息发布与撮合服务，不直接参与线下交易过程。',
          '交易双方应自行判断风险并妥善保留相关凭证。'
        ]
      },
      {
        heading: '风险提示',
        paragraphs: [
          '因不可抗力或第三方原因导致的服务中断，平台将尽力恢复。',
          '请勿进行平台外高风险支付行为，谨防诈骗。'
        ]
      }
    ]
  },
}

export default {
  name: 'DocsPage',
  computed: {
    docType() {
      return this.$route.params.type || 'agreement'
    },
    docConfig() {
      return DOCS_MAP[this.docType] || DOCS_MAP.agreement
    }
  }
}
</script>

<style scoped>
.docs-page {
  padding: 24px 0 40px;
}

.docs-card {
  background: #fff;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
}

.docs-header {
  margin-bottom: 24px;
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 16px;
}

.docs-title {
  margin: 0 0 8px;
  font-size: 30px;
  color: #1a1a2e;
}

.docs-subtitle {
  margin: 0;
  color: #909399;
}

.docs-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.docs-section h3 {
  margin: 0 0 10px;
  font-size: 18px;
  color: #303133;
}

.docs-section p {
  margin: 0 0 8px;
  line-height: 1.8;
  color: #606266;
}

.docs-footer {
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid #ebeef5;
}
</style>
