<script lang="ts">
import { defineComponent, ref } from 'vue';

export default defineComponent({
  setup() {
    const myButton = ref<HTMLButtonElement | null>(null);
    let text;
    const logButtonText = () => {
        text = myButton.value?.textContent; // "Click Me"
    };
    logButtonText();

    return {
      myButton,
      logButtonText,
      "text":text
    };
  },
  onClick(){}
});
</script>
<template>
    <button class="btn" onclick="this.onClick()">{{ this.text }}</button>
</template>