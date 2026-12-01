
import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import {
  Box,
  Card,
  TextField,
  Typography,
  Button,
  InputAdornment,
  IconButton,
  Alert,
} from "@mui/material";

import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";

import api from "../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      // Mengirim email dan password ke API
      const response = await api.post("/login", {
        email,
        password,
      });

      const result = response.data;

      // Memeriksa apakah login berhasil
      if (result.success && result.data?.access_token) {
        // Menyimpan status login
        sessionStorage.setItem("isLoggedIn", "true");

        // Menyimpan informasi autentikasi
        sessionStorage.setItem(
          "access_token",
          result.data.access_token
        );

        sessionStorage.setItem(
          "refresh_token",
          result.data.refresh_token
        );

        sessionStorage.setItem("username", email);

        // Masuk ke halaman dashboard
        navigate("/", { replace: true });
      } else {
        setError(result.message || "Login gagal!");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError(
        "Login gagal. Periksa email, password, atau koneksi server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="login-container">
      <Card className="login-card" elevation={0}>
        <Box className="login-icon">
          <LockOutlinedIcon />
        </Box>

        <Typography className="login-title">
          Welcome Student Dashboard!
        </Typography>

        <Typography className="login-subtitle">
          Silakan login untuk mengakses Student Dashboard
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleLogin}>
          <Typography className="field-label">
            Email
          </Typography>

          <TextField
            fullWidth
            placeholder="Masukkan email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            required
            className="login-input"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlineRoundedIcon />
                  </InputAdornment>
                ),
              },
            }}
          />

          <Typography className="field-label">
            Password
          </Typography>

          <TextField
            fullWidth
            placeholder="Masukkan password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
            required
            className="login-input"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? (
                        <VisibilityOffOutlinedIcon />
                      ) : (
                        <VisibilityOutlinedIcon />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Memproses..." : "Login"}
          </Button>
        </Box>
      </Card>
    </Box>
  );
}
