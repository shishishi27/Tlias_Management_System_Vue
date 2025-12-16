<script setup>
import { getEmpJobCountApi, getEmpGenderCountApi } from '@/api/empCount.js';
import { ref, onMounted, onBeforeUnmount } from 'vue';
import * as echarts from 'echarts';
import { ElMessage } from 'element-plus';

const chartJobRef = ref();
let chartInstanceJob = null;
const chartGenderRef = ref();
let chartInstanceGender = null;

const initChartJob = async () => {
    if (!chartJobRef.value) return;
    chartInstanceJob = echarts.init(chartJobRef.value);
    const result = await getEmpJobCountApi();
    if (result.code) {
      chartInstanceJob.setOption({
        title: { text: '员工职位统计' },
        tooltip: { trigger: 'axis' },
        xAxis: { 
            type: 'category', 
            data: result.data.jobList,
            axisLabel: { interval: 0 }
         },
        yAxis: { type: 'value', min: 0, name: '人数'},
        series: [{ 
            name: '员工数量', 
            type: 'bar', 
            data: result.data.dataList,
            itemStyle: { color: '#409eff' }
         }]
      })
    } else { 
        ElMessage.error('查询失败');
        chartInstanceJob.setOption({
            title: { text: '员工职位统计（数据加载失败）' },
            xAxis: { type: 'category', data: ['暂无数据'] },
            yAxis: { type: 'value' },
            series: [{ type: 'bar', data: [0] }]
        });
    }
};

const initChartGender = async () => { 
    if (!chartGenderRef.value) return;
    chartInstanceGender = echarts.init(chartGenderRef.value);
    const result = await getEmpGenderCountApi();
    if (result.code) { 
        chartInstanceGender.setOption({
            title: { text: '员工性别统计' },
            tooltip: { trigger: 'item' },
            legend: {
                bottom: '10%',
                left: 'center'
            },
            series: [
                {
                name: 'Access From',
                type: 'pie',
                radius: ['40%', '60%'],
                avoidLabelOverlap: false,
                itemStyle: {
                    borderRadius: 10,
                    borderColor: '#fff',
                    borderWidth: 2
                },
                label: {
                    show: false,
                    position: 'center'
                },
                labelLine: {
                    show: false
                },
                data: [
                    { value: result.data[0]["num"], name: result.data[0]["gen"] },
                    { value: result.data[1]["num"], name: result.data[1]["gen"] },
                ],
                }
            ]
        })
    }else{
        ElMessage.error('查询失败');
        chartInstanceGender.setOption({
            title: { text: '员工性别统计（数据加载失败）' },
            xAxis: { type: 'category', data: ['暂无数据'] },
            yAxis: { type: 'value' },
        });
    }
};

onMounted(() => {
    initChartJob();
    initChartGender();
    window.addEventListener('resize', () => chartInstanceJob?.resize());
    window.addEventListener('resize', () => chartInstanceGender?.resize());
});

onBeforeUnmount(() => {
  if (chartInstanceJob) {
    chartInstanceJob.dispose();
    chartInstanceJob = null;
  }
  if (chartInstanceGender) {
    chartInstanceGender.dispose();
    chartInstanceGender = null;
  }
});
</script>

<template>
   <div class="chart-wrapper">
      <div ref="chartJobRef" class="chart-item"></div>
      <div ref="chartGenderRef" class="chart-item"></div>
   </div>

</template>

<style scoped>
.chart-wrapper {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  padding: 20px;
  height: 500px;
}
.chart-item {
  flex: 1;
  min-width: 300px;
  height: 100%;
}
</style>