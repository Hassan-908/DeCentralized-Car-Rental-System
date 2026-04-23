import Home from "./Home";
import Navbar from "../src/components/Navbar";
import BookingSuccess from "./components/BookingSuccess";
import ScrollToTop from "./components/ScrollToTop";
import "../src/styles.css";
import { ThemeProvider, createTheme, CssBaseline, Box } from "@mui/material";
import { Routes, Route } from "react-router-dom";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#ff6b4a",
    },
    secondary: {
      main: "#7c3aed",
    },
    background: {
      default: "#08111f",
      paper: "rgba(12, 20, 36, 0.9)",
    },
    text: {
      primary: "#f5f7fb",
      secondary: "#a9b4c7",
    },
  },
  shape: {
    borderRadius: 18,
  },
  typography: {
    fontFamily: '"Manrope", "Plus Jakarta Sans", "Segoe UI", sans-serif',
    h1: {
      fontWeight: 800,
      letterSpacing: "-0.04em",
      fontSize: "clamp(4.8rem, 6vw, 6.4rem)",
      lineHeight: 1.06,
    },
    h2: {
      fontWeight: 700,
      letterSpacing: "-0.03em",
      fontSize: "clamp(3.2rem, 4.2vw, 4rem)",
      lineHeight: 1.14,
    },
    h3: {
      fontWeight: 700,
      lineHeight: 1.2,
    },
    body1: {
      fontSize: "1.8rem",
      fontWeight: 500,
      lineHeight: 1.65,
    },
    body2: {
      fontSize: "1.7rem",
      fontWeight: 400,
      lineHeight: 1.6,
    },
    button: {
      textTransform: "none",
      fontWeight: 700,
      letterSpacing: "0.01em",
      fontSize: "1.7rem",
    },
  },
  components: {
    MuiContainer: {
      styleOverrides: {
        root: {
          width: "100%",
          maxWidth: "1200px !important",
          margin: "0 auto",
          paddingLeft: "20px !important",
          paddingRight: "20px !important",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          padding: "10px 20px",
          transition: "transform 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease",
          '&:hover': {
            transform: "scale(1.05)",
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          overflow: "hidden",
          boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          overflow: "hidden",
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: "100vh",
          background:
            "radial-gradient(circle at top left, rgba(255,107,74,0.18), transparent 28%), radial-gradient(circle at top right, rgba(124,58,237,0.16), transparent 30%), linear-gradient(180deg, #08111f 0%, #0c1628 45%, #08111f 100%)",
        }}
      >
        <ScrollToTop />
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/booking-confirmation" element={<BookingSuccess />} />
        </Routes>
      </Box>
    </ThemeProvider>
  );
}

export default App;
