import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Box, Button, Card, CardContent, Chip, Container, Stack, Typography } from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";

const formatIndianDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

const formatIndianCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

function BookingSuccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const detailsRef = useRef(null);
  const emailStatus = location.state?.emailStatus || "idle";
  const emailMessage =
    location.state?.emailMessage || "You will receive your booking details and receipt via email shortly.";

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.body.style.overflowY = "auto";
    document.body.style.overflow = "auto";

    return () => {
      document.body.style.overflowY = "auto";
      document.body.style.overflow = "auto";
    };
  }, []);

  const booking = (() => {
    const routeBooking = location.state?.booking;
    if (routeBooking) {
      return routeBooking;
    }

    const latestBooking = localStorage.getItem("latestBooking");
    if (latestBooking) {
      return JSON.parse(latestBooking);
    }

    const bookings = JSON.parse(localStorage.getItem("bookings") || "[]");
    return bookings[0] || null;
  })();
  const transactionHash = location.state?.transactionHash || booking?.transactionHash || booking?.bookingId;

  const savedBookings = (() => {
    return JSON.parse(localStorage.getItem("bookings") || "[]");
  })();

  const handleViewBooking = () => {
    detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleViewMyBookings = () => {
    document.getElementById("saved-bookings-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <Box
      component="main"
      sx={{
        minHeight: "100vh",
        overflowY: "auto",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        py: { xs: 5, md: 6 },
      }}
    >
      <Container maxWidth={false}>
        <Box sx={{ display: "flex", justifyContent: "center", mb: 4 }}>
          <Stack spacing={2} alignItems="center" textAlign="center" sx={{ maxWidth: 760 }}>
            <CheckCircleRoundedIcon sx={{ fontSize: 56, color: "#22c55e" }} />
            <Typography sx={{ color: "#ffffff", fontWeight: 800, fontSize: "clamp(2.8rem, 3vw, 3.2rem)", lineHeight: 1.1 }}>
              Booking Confirmed!
            </Typography>
            <Typography sx={{ color: "#cbd5e1", fontSize: "clamp(1.6rem, 1.8vw, 1.8rem)", lineHeight: 1.65, maxWidth: 720 }}>
              Your reservation is complete and your booking details will be sent to your email shortly.
            </Typography>
            <Typography sx={{ color: "#94a3b8", fontSize: "1.6rem", lineHeight: 1.6 }}>
              We&apos;ve also saved this booking in your account.
            </Typography>
            {emailStatus === "error" && (
              <Typography
                sx={{
                  color: "#fca5a5",
                  fontSize: "1.55rem",
                  lineHeight: 1.5,
                }}
              >
                {emailMessage}
              </Typography>
            )}
          </Stack>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <Card
            elevation={0}
            sx={{
              width: "100%",
              maxWidth: 900,
              borderRadius: 4,
              border: "1px solid rgba(255,255,255,0.08)",
              background: "linear-gradient(180deg, rgba(11,18,32,0.98), rgba(2,6,23,0.98))",
              boxShadow: "0 30px 80px rgba(0,0,0,0.4)",
            }}
          >
            <CardContent sx={{ p: { xs: 3, md: 5 } }}>
              <Stack spacing={3.5} alignItems="center" textAlign="center">
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <Button variant="contained" onClick={handleViewBooking} sx={{ fontSize: "1.7rem", px: 2.5, py: 1.25 }}>
                    View Booking
                  </Button>
                  <Button variant="outlined" onClick={handleViewMyBookings} sx={{ fontSize: "1.7rem", px: 2.5, py: 1.25 }}>
                    View My Bookings
                  </Button>
                  <Button variant="outlined" onClick={() => navigate("/")} sx={{ fontSize: "1.7rem", px: 2.5, py: 1.25 }}>
                    Go Home
                  </Button>
                </Stack>

                <Box
                  ref={detailsRef}
                  sx={{
                    width: "100%",
                    mt: 2,
                    p: { xs: 2.5, md: 3 },
                    borderRadius: 3,
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    textAlign: "left",
                  }}
                >
                  <Stack spacing={2.2}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2} flexWrap="wrap">
                      <Typography variant="h5" sx={{ color: "#ffffff", fontWeight: 700 }}>
                        Booking Details
                      </Typography>
                      <Chip
                        label="Confirmed"
                        sx={{
                          bgcolor: "rgba(34,197,94,0.14)",
                          color: "#86efac",
                          fontWeight: 700,
                        }}
                      />
                    </Stack>

                    <Stack spacing={1.25}>
                      <Typography color="text.secondary">Booking ID</Typography>
                      <Typography sx={{ color: "#ffffff", fontWeight: 700, wordBreak: "break-all" }}>
                        {booking?.bookingId || "N/A"}
                      </Typography>
                    </Stack>

                    <Stack spacing={1.25}>
                      <Typography color="text.secondary">Transaction Hash</Typography>
                      <Typography sx={{ color: "#ffffff", fontWeight: 700, wordBreak: "break-all" }}>
                        {transactionHash || "N/A"}
                      </Typography>
                    </Stack>

                    <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
                      <Box sx={{ flex: 1 }}>
                        <Typography color="text.secondary">Car</Typography>
                        <Typography sx={{ color: "#ffffff", fontWeight: 700 }}>{booking?.carName || "N/A"}</Typography>
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography color="text.secondary">Status</Typography>
                        <Typography sx={{ color: "#ffffff", fontWeight: 700 }}>{booking?.status || "Confirmed"}</Typography>
                      </Box>
                    </Stack>

                    <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
                      <Box sx={{ flex: 1 }}>
                        <Typography color="text.secondary">Pickup</Typography>
                        <Typography sx={{ color: "#ffffff", fontWeight: 700 }}>{booking?.pickUp || "N/A"}</Typography>
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography color="text.secondary">Drop</Typography>
                        <Typography sx={{ color: "#ffffff", fontWeight: 700 }}>{booking?.dropOff || "N/A"}</Typography>
                      </Box>
                    </Stack>

                    <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
                      <Box sx={{ flex: 1 }}>
                        <Typography color="text.secondary">Pickup Date</Typography>
                        <Typography sx={{ color: "#ffffff", fontWeight: 700 }}>{formatIndianDate(booking?.pickTime)}</Typography>
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography color="text.secondary">Drop Date</Typography>
                        <Typography sx={{ color: "#ffffff", fontWeight: 700 }}>{formatIndianDate(booking?.dropTime)}</Typography>
                      </Box>
                    </Stack>

                    <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
                      <Box sx={{ flex: 1 }}>
                        <Typography color="text.secondary">Total Price</Typography>
                        <Typography sx={{ color: "#ffffff", fontWeight: 700 }}>
                          {formatIndianCurrency(booking?.totalPriceInr)}
                        </Typography>
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography color="text.secondary">Blockchain Payment</Typography>
                        <Typography sx={{ color: "#ffffff", fontWeight: 700 }}>
                          {booking?.totalPriceEth ? `${Number(booking.totalPriceEth).toFixed(6)} ETH` : "N/A"}
                        </Typography>
                      </Box>
                    </Stack>
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Box>

        <Box id="saved-bookings-section" sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <Card
            elevation={0}
            sx={{
              width: "100%",
              maxWidth: 900,
              borderRadius: 4,
              border: "1px solid rgba(255,255,255,0.08)",
              background: "rgba(11,18,32,0.92)",
              boxShadow: "0 24px 60px rgba(0,0,0,0.3)",
            }}
          >
            <CardContent sx={{ p: { xs: 3, md: 4 } }}>
              <Stack spacing={2.5}>
                <Typography sx={{ color: "#ffffff", fontWeight: 700, fontSize: "2rem" }}>
                  Saved Bookings
                </Typography>

                {savedBookings.length > 0 ? (
                  <Stack spacing={1.5}>
                    {savedBookings.slice(0, 3).map((savedBooking) => (
                      <Box
                        key={savedBooking.bookingId}
                        sx={{
                          p: 2,
                          borderRadius: 3,
                          background: "rgba(255,255,255,0.04)",
                          border: "1px solid rgba(255,255,255,0.08)",
                        }}
                      >
                        <Typography sx={{ color: "#ffffff", fontWeight: 700 }}>
                          {savedBooking.carName} - {formatIndianCurrency(savedBooking.totalPriceInr)}
                        </Typography>
                        <Typography sx={{ color: "#cbd5e1", fontSize: "1.5rem" }}>
                          {savedBooking.pickUp} to {savedBooking.dropOff} | {formatIndianDate(savedBooking.pickTime)} - {formatIndianDate(savedBooking.dropTime)}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                ) : (
                  <Typography sx={{ color: "#cbd5e1" }}>No saved bookings found.</Typography>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Box>
      </Container>
    </Box>
  );
}

export default BookingSuccess;