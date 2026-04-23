import SelectCar from "../images/plan/icon1.png";
import Contact from "../images/plan/icon2.png";
import Drive from "../images/plan/icon3.png";
import { Box, Card, CardContent, Container, Grid, Stack, Typography } from "@mui/material";

const steps = [
  {
    icon: SelectCar,
    title: "Select your car",
    copy: "Pick from top Indian rentals.",
  },
  {
    icon: Contact,
    title: "Connect instantly",
    copy: "Connect wallet and continue fast.",
  },
  {
    icon: Drive,
    title: "Drive with confidence",
    copy: "Confirm booking and hit the road.",
  },
];

function PlanTrip() {
  return (
    <>
      <Box component="section" id="plan-section" sx={{ py: { xs: 5, md: 6 } }}>
        <Container maxWidth={false}>
          <Stack spacing={2.5}>
            <Box sx={{ maxWidth: 760 }}>
              <Typography variant="overline" sx={{ color: "primary.main", fontWeight: 800, letterSpacing: "0.2em" }}>
                How it works
              </Typography>
              <Typography variant="h2" sx={{ mt: 1, mb: 1.5 }}>
                Plan your India trip in minutes.
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 640 }}>
                Compact 3-step flow from selection to confirmation.
              </Typography>
            </Box>

            <Grid container spacing={2} sx={{ gridTemplateColumns: { md: "repeat(3, 1fr)" } }}>
              {steps.map((step) => (
                <Grid item xs={12} md={4} key={step.title}>
                  <Card
                    elevation={0}
                    sx={{
                      height: "100%",
                      p: 0,
                      borderRadius: 2.5,
                      bgcolor: "rgba(10, 18, 32, 0.7)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
                    }}
                  >
                    <CardContent sx={{ p: { xs: 2, md: 2.25 } }}>
                      <Stack spacing={1.25}>
                        <Box
                          component="img"
                          src={step.icon}
                          alt={step.title}
                          sx={{ width: 48, height: 48, objectFit: "contain" }}
                        />
                        <Typography variant="h6" sx={{ fontWeight: 800 }}>
                          {step.title}
                        </Typography>
                        <Typography color="text.secondary" sx={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {step.copy}
                        </Typography>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Stack>
        </Container>
      </Box>
    </>
  );
}

export default PlanTrip;
