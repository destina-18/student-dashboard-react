
import { useState, useEffect } from "react";

import {
  Box,
  Card,
  Typography,
  Avatar,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Alert,
  CircularProgress,
} from "@mui/material";

import PeopleIcon from "@mui/icons-material/People";
import MaleIcon from "@mui/icons-material/Male";
import FemaleIcon from "@mui/icons-material/Female";
import ClassIcon from "@mui/icons-material/Class";

import StatCard from "../components/StatCard";
import {
  getOverview,
  getStudents,
} from "../services/studentServices";

// Tipe data siswa dari backend
interface Student {
  id: number;
  nis: string;
  name: string;
  class: string;
  gender: string;
  status: string;
}

// Tipe data overview
interface Overview {
  greeting?: {
    admin_name: string;
    school_name: string;
    academic_year: string;
    semester: string;
  };
  stats: {
    total_students: number;
    male_students: number;
    female_students: number;
    total_classes: number;
  };
}

// Urutan tingkat kelas
const GRADE_ORDER: Record<string, number> = {
  X: 1,
  XI: 2,
  XII: 3,
};

// Mengurutkan kelas
const sortClass = (a: string, b: string) => {
  const getGrade = (value: string) => {
    const grade = value.trim().split(/\s+/)[0];
    return GRADE_ORDER[grade] ?? 99;
  };

  const gradeDiff = getGrade(a) - getGrade(b);

  if (gradeDiff !== 0) {
    return gradeDiff;
  }

  return a.localeCompare(b);
};

// Format gender dari backend
const formatGender = (gender: string) => {
  switch (gender.toLowerCase()) {
    case "male":
      return "Laki-laki";
    case "female":
      return "Perempuan";
    default:
      return gender;
  }
};

// Format status dari backend
const formatStatus = (status: string) => {
  switch (status.toLowerCase()) {
    case "active":
      return "Aktif";
    case "inactive":
      return "Nonaktif";
    case "cuti":
      return "Cuti";
    default:
      return status;
  }
};

// Warna status
const statusStyle: Record<
  string,
  { bg: string; color: string }
> = {
  Aktif: {
    bg: "#dcfce7",
    color: "#15803d",
  },
  Cuti: {
    bg: "#fef3c7",
    color: "#b45309",
  },
  Nonaktif: {
    bg: "#eeeeee",
    color: "#666666",
  },
};

const CIRCUMFERENCE = 2 * Math.PI * 40;

export default function DashboardContent() {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(6);

  // State overview
  const [overview, setOverview] =
    useState<Overview | null>(null);

  // State data siswa
  const [students, setStudents] =
    useState<Student[]>([]);

  // Loading
  const [loadingOverview, setLoadingOverview] =
    useState(true);

  const [loadingStudents, setLoadingStudents] =
    useState(true);

  // Error
  const [overviewError, setOverviewError] =
    useState("");

  const [studentsError, setStudentsError] =
    useState("");

  // Mengambil data dari backend
  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const response = await getOverview();

        if (response.success) {
          setOverview(response.data);
        } else {
          setOverviewError(
            response.message || "Gagal mengambil statistik."
          );
        }
      } catch (error) {
        console.error("Overview API error:", error);

        setOverviewError(
          "Gagal mengambil statistik dashboard."
        );
      } finally {
        setLoadingOverview(false);
      }
    };

    const fetchStudents = async () => {
      try {
        const response = await getStudents();

        if (response.success && Array.isArray(response.data)) {
          setStudents(response.data);
        } else {
          setStudentsError(
            response.message || "Gagal mengambil data siswa."
          );
        }
      } catch (error) {
        console.error("Students API error:", error);

        setStudentsError(
          "Gagal mengambil data siswa dari server."
        );
      } finally {
        setLoadingStudents(false);
      }
    };

    fetchOverview();
    fetchStudents();
  }, []);

  // Statistik dari API Overview
  const totalStudents =
    overview?.stats?.total_students ?? 0;

  const maleStudents =
    overview?.stats?.male_students ?? 0;

  const femaleStudents =
    overview?.stats?.female_students ?? 0;

  const totalClasses =
    overview?.stats?.total_classes ?? 0;

  // Menghitung jumlah siswa berdasarkan kelas
  const classData = Array.from(
    students.reduce((map, student) => {
      const className = student.class.trim();

      map.set(
        className,
        (map.get(className) ?? 0) + 1
      );

      return map;
    }, new Map<string, number>())
  )
    .map(([name, total]) => ({
      name,
      total,
    }))
    .sort((a, b) => sortClass(a.name, b.name));

  const maxStudents = Math.max(
    ...classData.map((item) => item.total),
    1
  );

  // Persentase gender
  const malePercent = totalStudents
    ? (maleStudents / totalStudents) * 100
    : 0;

  const femalePercent = totalStudents
    ? (femaleStudents / totalStudents) * 100
    : 0;

  const maleArc =
    (malePercent / 100) * CIRCUMFERENCE;

  // Pagination
  const displayedStudents = students.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box className="dashboard-content">

      {/* Judul */}
      <Box className="dashboard-heading">
        <Typography variant="h5">
          Dashboard
        </Typography>

        <Typography variant="body2" color="text.secondary">
          Selamat datang! Berikut ringkasan data siswa sekolah.
        </Typography>
      </Box>

      {/* Error Overview */}
      {overviewError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {overviewError}
        </Alert>
      )}

      {/* Statistik */}
      <Box className="stats-container">
        <StatCard
          title="Total Siswa"
          tone="red"
          value={loadingOverview ? "..." : totalStudents}
          icon={<PeopleIcon />}
        />

        <StatCard
          title="Laki-laki"
          tone="blue"
          value={loadingOverview ? "..." : maleStudents}
          icon={<MaleIcon />}
        />

        <StatCard
          title="Perempuan"
          tone="pink"
          value={loadingOverview ? "..." : femaleStudents}
          icon={<FemaleIcon />}
        />

        <StatCard
          title="Jumlah Kelas"
          tone="amber"
          value={loadingOverview ? "..." : totalClasses}
          icon={<ClassIcon />}
        />
      </Box>

      {/* Tabel dan Panel Samping */}
      <Box className="dashboard-grid">

        {/* Tabel Data Siswa */}
        <Card className="student-card" elevation={0}>
          <Box className="table-title">
            <Box>
              <Typography sx={{ fontWeight: 700 }}>
                Data Siswa
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
              >
                Daftar informasi siswa sekolah
              </Typography>
            </Box>
          </Box>

          {studentsError && (
            <Alert severity="error" sx={{ m: 2 }}>
              {studentsError}
            </Alert>
          )}

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nama Siswa</TableCell>
                  <TableCell>NIS</TableCell>
                  <TableCell>Kelas</TableCell>
                  <TableCell>Jenis Kelamin</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loadingStudents ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <CircularProgress size={24} sx={{ my: 2 }} />
                      <Typography variant="body2">
                        Memuat data siswa...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : displayedStudents.length > 0 ? (
                  displayedStudents.map((student) => {
                    const status = formatStatus(student.status);

                    const style =
                      statusStyle[status] ?? {
                        bg: "#eeeeee",
                        color: "#666666",
                      };

                    return (
                      <TableRow key={student.id} hover>
                        <TableCell>
                          <Box className="student-name">
                            <Avatar className="student-avatar">
                              {student.name.trim().charAt(0).toUpperCase()}
                            </Avatar>

                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 600 }}
                            >
                              {student.name.trim()}
                            </Typography>
                          </Box>
                        </TableCell>

                        <TableCell>{student.nis}</TableCell>

                        <TableCell>
                          {student.class.trim()}
                        </TableCell>

                        <TableCell>
                          {formatGender(student.gender)}
                        </TableCell>

                        <TableCell>
                          <Chip
                            label={status}
                            size="small"
                            className={`status-chip status-${status.toLowerCase()}`}
                            sx={{
                              backgroundColor: style.bg,
                              color: style.color,
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      Belum ada data siswa.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={students.length}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(Number(event.target.value));
              setPage(0);
            }}
            rowsPerPageOptions={[6, 10]}
            labelRowsPerPage="Baris:"
            labelDisplayedRows={({ from, to, count }) =>
              `${from}-${to} dari ${count}`
            }
          />
        </Card>

        {/* Panel Samping */}
        <Box className="dashboard-side">

          {/* Siswa Per Kelas */}
          <Card className="class-card" elevation={0}>
            <Typography className="card-title">
              Siswa per Kelas
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              Jumlah siswa berdasarkan kelas
            </Typography>

            <Box className="class-list">
              {loadingStudents ? (
                <CircularProgress size={22} />
              ) : classData.length > 0 ? (
                classData.map((item) => (
                  <Box className="class-item" key={item.name}>
                    <Typography
                      variant="caption"
                      className="class-name"
                    >
                      {item.name}
                    </Typography>

                    <Box className="class-progress">
                      <Box
                        className={`class-progress-fill${
                          item.total < maxStudents
                            ? " is-low"
                            : ""
                        }`}
                        sx={{
                          width: `${
                            (item.total / maxStudents) * 100
                          }%`,
                        }}
                      />
                    </Box>

                    <Typography
                      variant="caption"
                      className="class-count"
                    >
                      {item.total}
                    </Typography>
                  </Box>
                ))
              ) : (
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Belum ada data kelas.
                </Typography>
              )}
            </Box>

            <Box className="class-total">
              <Typography
                variant="caption"
                color="text.secondary"
              >
                Total seluruh siswa
              </Typography>

              <Typography
                color="primary"
                sx={{ fontWeight: 700 }}
              >
                {loadingStudents
                  ? "Memuat..."
                  : `${students.length} Siswa`}
              </Typography>
            </Box>
          </Card>

          {/* Komposisi Gender */}
          <Card className="class-card" elevation={0}>
            <Typography className="card-title">
              Komposisi Gender
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              Dari total {totalStudents} siswa
            </Typography>

            {loadingOverview ? (
              <CircularProgress size={22} sx={{ mt: 2 }} />
            ) : (
              <Box className="gender-body">
                <svg
                  width="104"
                  height="104"
                  viewBox="0 0 104 104"
                  role="img"
                  aria-label={`${Math.round(
                    malePercent
                  )} persen laki-laki, ${Math.round(
                    femalePercent
                  )} persen perempuan`}
                >
                  <circle
                    cx="52"
                    cy="52"
                    r="40"
                    fill="none"
                    stroke={
                      totalStudents ? "#BE185D" : "#EFEAE8"
                    }
                    strokeWidth="16"
                  />

                  {totalStudents > 0 && (
                    <circle
                      cx="52"
                      cy="52"
                      r="40"
                      fill="none"
                      stroke="#1D4ED8"
                      strokeWidth="16"
                      strokeDasharray={`${maleArc} ${CIRCUMFERENCE}`}
                      transform="rotate(-90 52 52)"
                    />
                  )}
                </svg>

                <Box className="gender-legend">
                  <Box>
                    <span className="dot dot-male" />
                    Laki-laki · {maleStudents} (
                    {Math.round(malePercent)}%)
                  </Box>

                  <Box>
                    <span className="dot dot-female" />
                    Perempuan · {femaleStudents} (
                    {Math.round(femalePercent)}%)
                  </Box>
                </Box>
              </Box>
            )}
          </Card>
        </Box>
      </Box>
    </Box>
  );
}
