<script setup lang="ts">
import { computed } from 'vue'
import { useConfig } from '@/composables/useConfig'
import { useIconFont } from '@/composables/useIconFont'
const { configs } = useConfig()

const currentConfig = computed(() => configs.value)

const { IconFont } = useIconFont()

const contacts = computed(() => {
  if (!currentConfig.value || !currentConfig.value.contact) return []
  return currentConfig.value.contact
})
</script>

<template>
  <div class="contact-box" data-tour="contact">
    <a
      v-for="contact in contacts"
      :key="contact.name"
      :href="contact.href"
      class="contact css-cursor-hover-enabled"
    >
      <img v-if="contact.imgSrc" :src="contact.imgSrc" alt="" />
      <icon-font v-if="contact.iconfont" :type="contact.iconfont" />
      <span :data-text="contact.name">{{ contact.name }}</span>
    </a>
  </div>
</template>

<style scoped>
.contact-box {
  position: absolute;
  left: calc(clamp(calc(20px * var(--page-scale, 1)), calc(1.25 * var(--u)), 100vw) + var(--safe-left));
  top: calc(clamp(calc(186px * var(--page-scale, 1)), calc(11.625 * var(--u)), 100vw) + var(--safe-top));
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(calc(20px * var(--page-scale, 1)), calc(1.25 * var(--u)), 100vw);
  height: auto;
  z-index: 2;
}

.contact {
  height: max-content;
  width: fit-content;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  position: relative;
  margin: 0;
  transition: transform 0.05s;
}

.contact span {
  margin: clamp(calc(5px * var(--page-scale, 1)), calc(0.3125 * var(--u)), 100vw) 0 0;
  font-size: clamp(calc(20px * var(--page-scale, 1)), calc(1.25 * var(--u)), 100vw);
  color: #003153;
  font-weight: bold;
  position: relative;
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}

.contact span::before {
  content: attr(data-text);
  position: absolute;
  left: 0;
  color: transparent;
  -webkit-text-stroke: clamp(calc(2px * var(--page-scale, 1)), calc(0.125 * var(--u)), 100vw) #fff;
  z-index: -1;
}

.arco-icon {
  font-size: clamp(calc(48px * var(--page-scale, 1)), calc(3 * var(--u)), 100vw);
  filter: drop-shadow(0px 0px clamp(calc(4px * var(--page-scale, 1)), calc(0.25 * var(--u)), 100vw) #fff6);
}

.contact img {
  height: clamp(calc(48px * var(--page-scale, 1)), calc(3 * var(--u)), 100vw);
  filter: drop-shadow(0px 0px clamp(calc(4px * var(--page-scale, 1)), calc(0.25 * var(--u)), 100vw) #fff6);
}

.contact:active {
  transform: scale(0.9);
}

/* ---- 极小/短窗紧凑档（≤495px 移动档 ∪ max-height:768px 矮窗档）----
   响应式原则：优先保留可读尺寸（图标仅 48→42），靠降 top/间距下限与藏序（P5-P8）腾空间，
   而非把元素等比缩没。top 下限 148px = LevelCard 底缘（≈136px）+ 间隙 */
@media screen and (max-width: 495px), screen and (max-height: 768px) {
  .contact-box {
    top: calc(clamp(calc(148px * var(--page-scale, 1)), calc(11.625 * var(--u)), 100vw) + var(--safe-top));
    gap: clamp(calc(8px * var(--page-scale, 1)), calc(1.25 * var(--u)), 100vw);
  }

  .contact {
    margin: 0;
  }

  .contact span {
    margin: clamp(calc(3px * var(--page-scale, 1)), calc(0.3125 * var(--u)), 100vw) 0 0;
    font-size: clamp(calc(16px * var(--page-scale, 1)), calc(1.25 * var(--u)), 100vw);
  }

  .arco-icon {
    font-size: clamp(calc(42px * var(--page-scale, 1)), calc(3 * var(--u)), 100vw);
  }

  .contact img {
    height: clamp(calc(42px * var(--page-scale, 1)), calc(3 * var(--u)), 100vw);
  }
}

/* P6 藏序第二：极窄/极矮先弃文字标签（图标本体可辨识） */
@media screen and (max-width: 330px), screen and (max-height: 540px) {
  .contact span {
    display: none;
  }
}

/* P8 整块藏序第二：Music（≤300px/440px）之后轮到联系，Task（≤260px/370px）最后弃 */
@media screen and (max-width: 280px), screen and (max-height: 380px) {
  .contact-box {
    display: none;
  }
}
</style>
