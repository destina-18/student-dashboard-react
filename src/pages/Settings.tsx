
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Grid,
  MenuItem,
  Paper,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";

import SchoolIcon from "@mui/icons-material/School";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import SaveIcon from "@mui/icons-material/Save";
import { getSettings, updateSettings } from "../services/studentServices";

const PRIMARY = "#b71c1c";
const PRIMARY_DARK = "#921616";

interface Settings {
  school_name: string;
  admin_name: string;
  email: string;
  academic_year: string;
  semester: string;
}

const initialSettings: Settings = {
  school_name: "",
  admin_name: "",
  email: "",
  academic_year: "",
  semester: "ganjil",
};

const cardSx = {
  p: { xs: 2.5, sm: 3.5 },
  borderRadius: 4,
  border: "1px solid #f1e3e3",
  boxShadow: "0 4px 20px rgba(183, 28, 28, 0.05)",
};

const primaryButtonSx = {
  backgroundColor: PRIMARY,
  borderRadius: 2,
  px: 3,
  py: 1.2,
  textTransform: "none",
  fontWeight: 600,
  boxShadow: "none",
  "&:hover": {
    backgroundColor: PRIMARY_DARK,
    boxShadow: "none",
  },
};

export default function ProfileContent() {
  const [profile, setProfile] = useState<Settings>(initialSettings);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  // Mengambil data settings dari backend
  const fetchSettings = async () => {
    try {
      setLoading(true);

      const response = await getSettings();

      // Backend mengembalikan data dalam response.data
      setProfile({
        school_name: response.data.school_name,
        admin_name: response.data.admin_name,
        email: response.data.email,
        academic_year: response.data.academic_year,
        semester: response.data.semester,
      });
    } catch (error: any) {
      console.error("Gagal mengambil settings:", error);

      setSnackbar({
        open: true,
        message:
          error.response?.data?.message ||
          "Gagal mengambil data pengaturan!",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Mengubah input form
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Menyimpan perubahan ke backend
  const handleSubmitProfile = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSaving(true);

      const response = await updateSettings(profile);

      setProfile((prev) => ({
        ...prev,
        ...response.data,
      }));

      setSnackbar({
        open: true,
        message: response.message || "Pengaturan berhasil diperbarui!",
        severity: "success",
      });
    } catch (error: any) {
      console.error("Gagal memperbarui settings:", error);

      setSnackbar({
        open: true,
        message:
          error.response?.data?.message ||
          "Gagal memperbarui pengaturan!",
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  // Tampilan loading
  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "60vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
        }}
      >
        <CircularProgress sx={{ color: PRIMARY }} />
        <Typography color="text.secondary">
          Memuat data pengaturan...
        </Typography>
      </Box>
    );
  }

  return (
    <Box className="profile-content">
      {/* Judul */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Pengaturan Profil
        </Typography>

        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
          Kelola informasi sekolah dan akun administrator.
        </Typography>
      </Box>

      {/* Kartu Profil */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          border: "1px solid #f1e3e3",
          boxShadow: "0 4px 20px rgba(183, 28, 28, 0.05)",
          overflow: "hidden",
          mb: 3,
        }}
      >
        {/* Banner */}
        <Box
          sx={{
            height: { xs: 100, sm: 130 },
            background: `linear-gradient(120deg, ${PRIMARY} 0%, #e53935 60%, #ff7961 100%)`,
          }}
        />

        <Box sx={{ px: { xs: 2.5, sm: 4 }, pb: 3 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2.5,
              mt: { xs: -5, sm: -6 },
              flexWrap: "wrap",
            }}
          >
            <Box
              sx={{
                width: { xs: 90, sm: 110 },
                height: { xs: 90, sm: 110 },
                borderRadius: "50%",
                backgroundColor: PRIMARY_DARK,
                border: "5px solid white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
              }}
            >
              <SchoolIcon sx={{ fontSize: 55 }} />
            </Box>

            <Box sx={{ pt: { xs: 0, sm: 6 } }}>
              <Typography sx={{ fontWeight: 700, fontSize: 21 }}>
                {profile.school_name}
              </Typography>

              <Typography color="text.secondary" variant="body2">
                {profile.email}
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 2,
              mt: 3,
              p: 2,
              borderRadius: 3,
              backgroundColor: "#fff8f8",
            }}
          >
            {[
              { label: "Tahun Ajaran", value: profile.academic_year },
              { label: "Semester", value: profile.semester },
              { label: "Administrator", value: profile.admin_name },
            ].map((item) => (
              <Box key={item.label} sx={{ textAlign: "center" }}>
                <Typography
                  sx={{ fontWeight: 700, fontSize: { xs: 12, sm: 16 } }}
                  color="primary"
                >
                  {item.value || "-"}
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  {item.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Paper>

      {/* Informasi Pengaturan */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper elevation={0} sx={cardSx}>
            <Typography sx={{ fontWeight: 700, fontSize: 17, mb: 3 }}>
              Informasi Sekolah
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <Box sx={{ display: "flex", gap: 1.5 }}>
                <SchoolIcon sx={{ color: PRIMARY }} />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Nama Sekolah
                  </Typography>
                  <Typography sx={{fontWeight: 600}}>
                    {profile.school_name || "-"}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: "flex", gap: 1.5 }}>
                <PersonIcon sx={{ color: PRIMARY }} />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Administrator
                  </Typography>
                  <Typography sx={{ fontWeight: 600 }}>
                    {profile.admin_name || "-"}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: "flex", gap: 1.5 }}>
                <EmailIcon sx={{ color: PRIMARY }} />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Email
                  </Typography>
                  <Typography sx={{ fontWeight: 600, wordBreak: "break-word" }}>
                    {profile.email || "-"}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: "flex", gap: 1.5 }}>
                <CalendarMonthIcon sx={{ color: PRIMARY }} />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Tahun Ajaran
                  </Typography>
                  <Typography sx={{fontWeight: 600}}>
                    {profile.academic_year || "-"}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <Paper elevation={0} sx={cardSx}>
            <Box sx={{ mb: 3 }}>
              <Typography sx={{ fontWeight: 700, fontSize: 17 }}>
                Informasi Pengaturan
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Perbarui informasi sekolah dan tahun akademik.
              </Typography>
            </Box>

            <Box component="form" onSubmit={handleSubmitProfile}>
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Nama Sekolah"
                    name="school_name"
                    value={profile.school_name}
                    onChange={handleChange}
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Nama Administrator"
                    name="admin_name"
                    value={profile.admin_name}
                    onChange={handleChange}
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    type="email"
                    value={profile.email}
                    onChange={handleChange}
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Tahun Ajaran"
                    name="academic_year"
                    value={profile.academic_year}
                    onChange={handleChange}
                    placeholder="2026/2027"
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    select
                    fullWidth
                    label="Semester"
                    name="semester"
                    value={profile.semester}
                    onChange={handleChange}
                    required
                  >
                    <MenuItem value="ganjil">Ganjil</MenuItem>
                    <MenuItem value="genap">Genap</MenuItem>
                  </TextField>
                </Grid>
              </Grid>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  mt: 3,
                }}
              >
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={
                    saving ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : (
                      <SaveIcon />
                    )
                  }
                  disabled={saving}
                  sx={primaryButtonSx}
                >
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </Button>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Notifikasi */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() =>
          setSnackbar((prev) => ({ ...prev, open: false }))
        }
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() =>
            setSnackbar((prev) => ({ ...prev, open: false }))
          }
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
