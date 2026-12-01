
import api from "./api";

// Mengambil semua data siswa
export const getStudents = async () => {
  const response = await api.get("/students");
  return response.data;
};

// Menambahkan siswa
export const createStudent = async (data: any) => {
  const response = await api.post("/students", data);
  return response.data;
};

// Mengubah data siswa
export const updateStudent = async (id: number, data: any) => {
  const response = await api.patch(`/students/${id}`, data);
  return response.data;
};

// Menghapus siswa
export const deleteStudent = async (id: number) => {
  const response = await api.delete(`/students/${id}`);
  return response.data;
};
