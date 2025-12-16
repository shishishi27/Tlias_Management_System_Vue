import request from "@/utils/request";


// 获取员工职位统计结果
export const getEmpJobCountApi = () => request.get('/reports/empJobCount');

// 获取员工性别统计结果
export const getEmpGenderCountApi = () => request.get(`/reports/empGenderCount`);


