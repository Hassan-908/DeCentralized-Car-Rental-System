import { Link } from "react-router-dom";
import Logo from "../images/logo/logo.png";
import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Box,
  Button,
  Chip,
  Drawer,
  IconButton,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

const navItems = [
  { label: "Browse cars", href: "#pick-section" },
  { label: "How it works", href: "#plan-section" },
  { label: "Book now", href: "#booking-section" },
];

function Navbar() {
  const [walletAddress, setWalletAddress] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    checkWalletConnection();
    addWalletListener();
  }, []);

  const checkWalletConnection = async () => {
    if (typeof window !== 'undefined' && typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({
          method: 'eth_accounts',
        });
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setIsConnected(true);
        } else {
          setIsConnected(false);
        }
      } catch (err) {
        console.error(err.message);
      }
    } else {
      /* MetaMask is not installed */
      console.log('Please install MetaMask');
    }
  };

  const connectWallet = async () => {
    if (typeof window !== 'undefined' && typeof window.ethereum !== 'undefined') {
      try {
        const permissions = await window.ethereum.request({
          method: 'wallet_requestPermissions',
          params: [
            {
              eth_accounts: {},
            },
          ],
        });

        if (permissions.length > 0) {
          const accounts = await window.ethereum.request({
            method: 'eth_requestAccounts',
          });
          setWalletAddress(accounts[0]);
          setIsConnected(true);
        } else {
          setIsConnected(false);
        }
      } catch (err) {
        console.error(err.message);
      }
    } else {
      /* MetaMask is not installed */
      console.log('Please install MetaMask');
    }
  };

  const disconnectWallet = () => {
    setWalletAddress('');
    setIsConnected(false);
  };

  const addWalletListener = async () => {
    if (typeof window !== 'undefined' && typeof window.ethereum !== 'undefined') {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setIsConnected(true);
        } else {
          setWalletAddress('');
          setIsConnected(false);
        }
      });
    } else {
      /* MetaMask is not installed */
      setIsConnected(false);
      console.log('Please install MetaMask');
    }
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backdropFilter: "blur(18px)",
        backgroundColor: "rgba(8, 17, 31, 0.72)",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <Toolbar sx={{ maxWidth: 1200, width: "100%", mx: "auto", py: 1.5, px: { xs: 2.5, md: 2.5 } }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexGrow: 1 }}>
          <Link to="/" onClick={() => window.scrollTo(0, 0)} style={{ display: "flex", alignItems: "center", textDecoration: "none" }}>
            <Box component="img" src={Logo} alt="logo-img" sx={{ width: 44, height: 44, objectFit: "contain" }} />
            <Box sx={{ ml: 1.25 }}>
              <Typography variant="subtitle2" sx={{ color: "text.secondary", letterSpacing: "0.18em", fontWeight: 700 }}>
                ONE
              </Typography>
              <Typography variant="h6" sx={{ lineHeight: 1, fontWeight: 800 }}>
                Rent A Car
              </Typography>
            </Box>
          </Link>
        </Box>

        <Stack direction="row" spacing={1.5} sx={{ display: { xs: "none", md: "flex" }, alignItems: "center" }}>
          {navItems.map((item) => (
            <Button key={item.href} href={item.href} sx={{ color: "text.primary", fontWeight: 600, fontSize: "1.8rem" }}>
              {item.label}
            </Button>
          ))}
        </Stack>

        <Stack direction="row" spacing={1.25} sx={{ ml: 2, alignItems: "center" }}>
          <Chip
            label={isConnected ? `Connected ${walletAddress.substring(0, 6)}...${walletAddress.substring(38)}` : "Wallet not connected"}
            sx={{
              display: { xs: "none", sm: "inline-flex" },
              color: isConnected ? "#b7ffd8" : "text.secondary",
              bgcolor: isConnected ? "rgba(39, 174, 96, 0.12)" : "rgba(255,255,255,0.06)",
            }}
          />
          <Button
            variant="contained"
            onClick={isConnected ? disconnectWallet : connectWallet}
            sx={{
              px: 2.5,
              py: 1.25,
              minWidth: isConnected ? 150 : 170,
              fontSize: "1.7rem",
              fontWeight: 800,
              boxShadow: "0 18px 40px rgba(255,107,74,0.28)",
            }}
          >
            {isConnected ? "Disconnect" : "Connect Wallet"}
          </Button>
          <IconButton
            onClick={() => setDrawerOpen(true)}
            sx={{ display: { xs: "inline-flex", md: "none" }, color: "text.primary" }}
          >
            <MenuRoundedIcon />
          </IconButton>
        </Stack>

        <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)} PaperProps={{ sx: { width: "min(88vw, 360px)", p: 3, bgcolor: "#0c1628" } }}>
          <Stack spacing={2.5}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="h6" fontWeight={800}>Menu</Typography>
              <IconButton onClick={() => setDrawerOpen(false)} sx={{ color: "text.primary" }}>
                <CloseRoundedIcon />
              </IconButton>
            </Stack>
            {navItems.map((item) => (
              <Button key={item.href} href={item.href} onClick={() => setDrawerOpen(false)} sx={{ justifyContent: "flex-start", color: "text.primary" }}>
                {item.label}
              </Button>
            ))}
            <Button variant="contained" onClick={isConnected ? disconnectWallet : connectWallet}>
              {isConnected ? "Disconnect Wallet" : "Connect Wallet"}
            </Button>
          </Stack>
        </Drawer>
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;
