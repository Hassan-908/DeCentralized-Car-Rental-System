import { Box, Button, Container, Grid, Link as MuiLink, Stack, TextField, Typography } from "@mui/material";

function Footer() {
  return (
    <>
      <Box component="footer" sx={{ py: { xs: 5, md: 6 }, borderTop: "1px solid rgba(255,255,255,0.08)", bgcolor: "rgba(8,17,31,0.95)" }}>
        <Container maxWidth={false}>
          <Grid container spacing={4}>
            <Grid item xs={12} md={5}>
              <Stack spacing={2}>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  <Box component="span" sx={{ color: "primary.main" }}>ONE</Box> - Rent A Car
                </Typography>
                <Typography color="text.secondary" sx={{ maxWidth: 480 }}>
                  A modern blockchain-powered rental experience built for Indian road trips, airport transfers, and clear INR pricing.
                </Typography>
                <Typography color="text.secondary">
                  <MuiLink href="tel:123456789" underline="hover" color="inherit">+91 12345 67890</MuiLink>
                  <Box component="span" sx={{ mx: 1.5 }}>•</Box>
                  <MuiLink href="mailto:one@rentacar.com" underline="hover" color="inherit">support@rentacar.in</MuiLink>
                </Typography>
              </Stack>
            </Grid>

            <Grid item xs={12} sm={6} md={2.5}>
              <Stack spacing={1.5}>
                <Typography variant="overline" sx={{ color: "primary.main", fontWeight: 800, letterSpacing: "0.18em" }}>Company</Typography>
                {[
                  ['Locations', '#pick-section'],
                  ['Careers', '#plan-section'],
                  ['Book now', '#booking-section'],
                  ['About us', '#hero-section'],
                ].map(([item, href]) => (
                  <MuiLink key={item} href={href} underline="hover" color="text.secondary">{item}</MuiLink>
                ))}
              </Stack>
            </Grid>

            <Grid item xs={12} sm={6} md={2.5}>
              <Stack spacing={1.5}>
                <Typography variant="overline" sx={{ color: "primary.main", fontWeight: 800, letterSpacing: "0.18em" }}>Working hours</Typography>
                <Typography color="text.secondary">Mon - Fri: 9:00AM - 9:00PM</Typography>
                <Typography color="text.secondary">Sat: 9:00AM - 7:00PM</Typography>
                <Typography color="text.secondary">Sun: Closed</Typography>
              </Stack>
            </Grid>

            <Grid item xs={12} md={2}>
              <Stack spacing={1.5}>
                <Typography variant="overline" sx={{ color: "primary.main", fontWeight: 800, letterSpacing: "0.18em" }}>Updates</Typography>
                <TextField size="small" type="email" placeholder="Enter email address" fullWidth />
                <Button variant="contained" fullWidth sx={{ fontSize: "1.8rem", py: 1.15 }}>Subscribe</Button>
              </Stack>
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, pt: 2.5, borderTop: "1px solid rgba(255,255,255,0.08)", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 2 }}>
            <Typography color="text.secondary">Created by Hassan Shaikh © 2026</Typography>
            <Typography color="text.secondary">Built for modern car sharing and blockchain checkout.</Typography>
          </Box>
        </Container>
      </Box>
    </>
  );
}

export default Footer;
