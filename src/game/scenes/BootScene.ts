import Phaser from 'phaser';
import { VEHICLES } from '../../config/vehicles';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public create(): void {
    this.generateAllTextures();
    this.scene.start('PreloadScene');
  }

  private generateAllTextures(): void {
    this.generateVehicleTextures();
    this.generateTrafficTextures();
    this.generatePickupTextures();
    this.generateSceneryTextures();
    this.generateRoadTextures();
    this.generateParticleTextures();
  }

  // 1. PLAYER VEHICLES TEXTURES
  private generateVehicleTextures(): void {
    VEHICLES.forEach((v) => {
      const canvas = document.createElement('canvas');
      canvas.width = v.width;
      canvas.height = v.length;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = v.width;
      const h = v.length;

      // Drop Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      this.drawRoundedRect(ctx, 2, 4, w - 4, h - 2, 8);
      ctx.fill();

      // Main Vehicle Body
      const bodyGrad = ctx.createLinearGradient(0, 0, w, 0);
      bodyGrad.addColorStop(0, this.hexToRgba(v.primaryColor, 0.85));
      bodyGrad.addColorStop(0.5, this.hexToRgba(v.primaryColor, 1.0));
      bodyGrad.addColorStop(1, this.hexToRgba(v.accentColor, 0.95));
      ctx.fillStyle = bodyGrad;
      this.drawRoundedRect(ctx, 2, 2, w - 4, h - 4, 10);
      ctx.fill();

      // Body outline
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      this.drawRoundedRect(ctx, 2, 2, w - 4, h - 4, 10);
      ctx.stroke();

      // Wheels
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 10, 3, 14); // Front Left
      ctx.fillRect(w - 3, 10, 3, 14); // Front Right
      ctx.fillRect(0, h - 24, 3, 14); // Rear Left
      ctx.fillRect(w - 3, h - 24, 3, 14); // Rear Right

      // Windshield & Glass
      ctx.fillStyle = '#0f172a';
      // Front Windshield
      this.drawRoundedRect(ctx, 6, 16, w - 12, 12, 3);
      ctx.fill();
      // Rear Window
      this.drawRoundedRect(ctx, 6, h - 22, w - 12, 8, 3);
      ctx.fill();
      // Side windows
      ctx.fillRect(5, 30, 3, h - 54);
      ctx.fillRect(w - 8, 30, 3, h - 54);

      // Roof
      ctx.fillStyle = this.hexToRgba(v.roofColor, 0.95);
      this.drawRoundedRect(ctx, 8, 28, w - 16, h - 52, 4);
      ctx.fill();

      // Thennakoon Tours Decal / Golden Stripe
      ctx.fillStyle = '#f1c40f';
      ctx.fillRect(w / 2 - 2, 6, 4, h - 14);

      // Headlights (Warm White Glow)
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(8, 4, 3, 0, Math.PI * 2);
      ctx.arc(w - 8, 4, 3, 0, Math.PI * 2);
      ctx.fill();

      // Taillights (Red)
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(6, h - 3, 6, 2);
      ctx.fillRect(w - 12, h - 3, 6, 2);

      this.textures.addCanvas(v.textureKey, canvas);
    });
  }

  // 2. SRI LANKAN TRAFFIC & OBSTACLES TEXTURES
  private generateTrafficTextures(): void {
    // A. SRI LANKAN TUK-TUK (Three-Wheeler)
    {
      const canvas = document.createElement('canvas');
      canvas.width = 34;
      canvas.height = 58;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        this.drawRoundedRect(ctx, 2, 4, 30, 52, 6);
        ctx.fill();

        // Green / Red Tuk Body
        ctx.fillStyle = '#16a34a'; // Sri Lanka Classic Green Tuk-tuk
        this.drawRoundedRect(ctx, 3, 3, 28, 50, 6);
        ctx.fill();

        // Black Canvas Hood / Roof
        ctx.fillStyle = '#18181b';
        this.drawRoundedRect(ctx, 5, 14, 24, 36, 4);
        ctx.fill();

        // Front Windshield
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(7, 8, 20, 6);

        // Front Single Wheel & Handlebars
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(15, 1, 4, 8);

        // Rear Tail Bar
        ctx.fillStyle = '#facc15';
        ctx.fillRect(7, 51, 20, 2);

        // Yellow Taxi Badge
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(11, 28, 12, 6);

        this.textures.addCanvas('traffic_tuktuk', canvas);
      }
    }

    // B. SRI LANKAN CTB BUS (Red Classic)
    {
      const canvas = document.createElement('canvas');
      canvas.width = 48;
      canvas.height = 110;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        this.drawRoundedRect(ctx, 2, 4, 44, 104, 6);
        ctx.fill();

        // Red CTB Body
        ctx.fillStyle = '#dc2626';
        this.drawRoundedRect(ctx, 3, 3, 42, 102, 6);
        ctx.fill();

        // White Sri Lankan Bus Stripes
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(3, 50, 42, 4);
        ctx.fillRect(3, 70, 42, 3);

        // Front Windscreen
        ctx.fillStyle = '#0f172a';
        this.drawRoundedRect(ctx, 6, 8, 36, 14, 2);
        ctx.fill();

        // Destination Board: COLOMBO - KANDY
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(10, 4, 28, 4);

        // Passenger Roof Vents & Windows
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(5, 26, 3, 70);
        ctx.fillRect(40, 26, 3, 70);
        ctx.fillRect(18, 30, 12, 16);
        ctx.fillRect(18, 56, 12, 16);

        // Headlights
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(6, 2, 6, 3);
        ctx.fillRect(36, 2, 6, 3);

        this.textures.addCanvas('traffic_bus_ctb', canvas);
      }
    }

    // C. PRIVATE LUXURY COACH (Blue/Violet)
    {
      const canvas = document.createElement('canvas');
      canvas.width = 48;
      canvas.height = 110;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        this.drawRoundedRect(ctx, 2, 4, 44, 104, 6);
        ctx.fill();

        // Metallic Royal Blue
        ctx.fillStyle = '#2563eb';
        this.drawRoundedRect(ctx, 3, 3, 42, 102, 6);
        ctx.fill();

        // Neon Yellow Graphics
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(4, 20);
        ctx.lineTo(44, 50);
        ctx.lineTo(4, 80);
        ctx.stroke();

        // Windscreen & AC Unit
        ctx.fillStyle = '#0f172a';
        this.drawRoundedRect(ctx, 6, 8, 36, 14, 2);
        ctx.fill();

        ctx.fillStyle = '#94a3b8';
        this.drawRoundedRect(ctx, 14, 38, 20, 28, 4);
        ctx.fill();

        this.textures.addCanvas('traffic_bus_private', canvas);
      }
    }

    // D. WHITE SEDAN
    {
      const canvas = document.createElement('canvas');
      canvas.width = 38;
      canvas.height = 70;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        this.drawRoundedRect(ctx, 2, 4, 34, 64, 8);
        ctx.fill();

        ctx.fillStyle = '#f8fafc';
        this.drawRoundedRect(ctx, 3, 3, 32, 62, 8);
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        this.drawRoundedRect(ctx, 6, 14, 26, 10, 2);
        ctx.fill();
        this.drawRoundedRect(ctx, 6, 48, 26, 8, 2);
        ctx.fill();

        ctx.fillStyle = '#e2e8f0';
        this.drawRoundedRect(ctx, 7, 26, 24, 20, 3);
        ctx.fill();

        this.textures.addCanvas('traffic_car_white', canvas);
      }
    }

    // E. RED COMPACT CAR
    {
      const canvas = document.createElement('canvas');
      canvas.width = 38;
      canvas.height = 70;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        this.drawRoundedRect(ctx, 2, 4, 34, 64, 8);
        ctx.fill();

        ctx.fillStyle = '#e11d48';
        this.drawRoundedRect(ctx, 3, 3, 32, 62, 8);
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        this.drawRoundedRect(ctx, 6, 14, 26, 10, 2);
        ctx.fill();
        this.drawRoundedRect(ctx, 6, 48, 26, 8, 2);
        ctx.fill();

        ctx.fillStyle = '#9f1239';
        this.drawRoundedRect(ctx, 7, 26, 24, 20, 3);
        ctx.fill();

        this.textures.addCanvas('traffic_car_red', canvas);
      }
    }

    // F. SILVER DELIVERY VAN
    {
      const canvas = document.createElement('canvas');
      canvas.width = 42;
      canvas.height = 82;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        this.drawRoundedRect(ctx, 2, 4, 38, 76, 8);
        ctx.fill();

        ctx.fillStyle = '#cbd5e1';
        this.drawRoundedRect(ctx, 3, 3, 36, 74, 8);
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        this.drawRoundedRect(ctx, 6, 12, 30, 12, 2);
        ctx.fill();

        ctx.fillStyle = '#94a3b8';
        this.drawRoundedRect(ctx, 7, 26, 28, 46, 4);
        ctx.fill();

        this.textures.addCanvas('traffic_van_silver', canvas);
      }
    }

    // G. MOTORBIKE
    {
      const canvas = document.createElement('canvas');
      canvas.width = 22;
      canvas.height = 46;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(7, 4, 8, 40);

        // Tires
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(9, 2, 4, 10);
        ctx.fillRect(9, 34, 4, 10);

        // Rider (Helmet + Jacket)
        ctx.fillStyle = '#ea580c'; // Bright Orange Helmet
        ctx.beginPath();
        ctx.arc(11, 20, 6, 0, Math.PI * 2);
        ctx.fill();

        // Handlebar
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(3, 10, 16, 2);

        this.textures.addCanvas('traffic_motorbike', canvas);
      }
    }

    // H. ROAD CONE
    {
      const canvas = document.createElement('canvas');
      canvas.width = 28;
      canvas.height = 28;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Base
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(2, 2, 24, 24);

        // Cone concentric circles
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(14, 14, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(14, 14, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(14, 14, 3, 0, Math.PI * 2);
        ctx.fill();

        this.textures.addCanvas('obstacle_cone', canvas);
      }
    }

    // I. ROAD BARRIER
    {
      const canvas = document.createElement('canvas');
      canvas.width = 56;
      canvas.height = 26;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Diagonal warning stripes (Red & White)
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 56, 26);

        ctx.fillStyle = '#dc2626';
        for (let i = -20; i < 70; i += 16) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i + 10, 0);
          ctx.lineTo(i + 2, 26);
          ctx.lineTo(i - 8, 26);
          ctx.fill();
        }

        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, 54, 24);

        this.textures.addCanvas('obstacle_barrier', canvas);
      }
    }
  }

  // 3. PICKUPS: GOLD COIN & FUEL JERRYCAN
  private generatePickupTextures(): void {
    // GOLD COIN
    {
      const canvas = document.createElement('canvas');
      canvas.width = 32;
      canvas.height = 32;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Glow
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 6;

        // Gold Outer Ring
        const grad = ctx.createRadialGradient(16, 16, 4, 16, 16, 14);
        grad.addColorStop(0, '#fef08a');
        grad.addColorStop(0.7, '#f59e0b');
        grad.addColorStop(1, '#b45309');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(16, 16, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(16, 16, 11, 0, Math.PI * 2);
        ctx.stroke();

        // Coin Icon (Star or Coin Stamp)
        ctx.fillStyle = '#78350f';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🪙', 16, 16);

        this.textures.addCanvas('pickup_coin', canvas);
      }
    }

    // FUEL JERRYCAN
    {
      const canvas = document.createElement('canvas');
      canvas.width = 32;
      canvas.height = 38;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Red Jerrycan
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 6;

        ctx.fillStyle = '#dc2626';
        this.drawRoundedRect(ctx, 4, 8, 24, 26, 4);
        ctx.fill();

        ctx.shadowBlur = 0;
        // Spout & Handle
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(8, 2, 16, 6);
        ctx.fillRect(6, 2, 4, 4);

        // White Fuel Droplet / Flame
        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 13px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⛽', 16, 22);

        this.textures.addCanvas('pickup_fuel', canvas);
      }
    }
  }

  // 4. ROADSIDE SCENERY & BILLBOARDS
  private generateSceneryTextures(): void {
    // COCONUT PALM TREE
    {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 70;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Trunk
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(32, 68);
        ctx.quadraticCurveTo(28, 40, 32, 24);
        ctx.stroke();

        // Palm Fronds (Top-Down Lush Sri Lanka Coconut Leaves)
        ctx.fillStyle = '#15803d';
        for (let i = 0; i < 6; i++) {
          ctx.save();
          ctx.translate(32, 24);
          ctx.rotate((i * Math.PI) / 3);
          ctx.beginPath();
          ctx.ellipse(0, -18, 6, 20, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Fresh light green highlights
        ctx.fillStyle = '#22c55e';
        for (let i = 0; i < 6; i++) {
          ctx.save();
          ctx.translate(32, 24);
          ctx.rotate((i * Math.PI) / 3 + 0.2);
          ctx.beginPath();
          ctx.ellipse(0, -14, 4, 14, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Coconuts in center
        ctx.fillStyle = '#a16207';
        ctx.beginPath();
        ctx.arc(30, 22, 3, 0, Math.PI * 2);
        ctx.arc(34, 22, 3, 0, Math.PI * 2);
        ctx.arc(32, 26, 3, 0, Math.PI * 2);
        ctx.fill();

        this.textures.addCanvas('scenery_palm', canvas);
      }
    }

    // TROPICAL BUSH / JUNGLE CANOPY
    {
      const canvas = document.createElement('canvas');
      canvas.width = 54;
      canvas.height = 54;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#065f46';
        ctx.beginPath();
        ctx.arc(27, 27, 24, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#059669';
        ctx.beginPath();
        ctx.arc(22, 22, 16, 0, Math.PI * 2);
        ctx.arc(32, 26, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(24, 20, 8, 0, Math.PI * 2);
        ctx.fill();

        this.textures.addCanvas('scenery_tree_bush', canvas);
      }
    }

    // MOUNTAIN ROCK (Kadugannawa pass style)
    {
      const canvas = document.createElement('canvas');
      canvas.width = 48;
      canvas.height = 48;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(8, 40);
        ctx.lineTo(16, 12);
        ctx.lineTo(34, 8);
        ctx.lineTo(44, 28);
        ctx.lineTo(38, 42);
        ctx.closePath();
        ctx.fill();

        // Shading
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.moveTo(16, 12);
        ctx.lineTo(34, 8);
        ctx.lineTo(26, 26);
        ctx.closePath();
        ctx.fill();

        this.textures.addCanvas('scenery_rock', canvas);
      }
    }

    // THENNAKOON TOURS BILLBOARD 1
    {
      const canvas = document.createElement('canvas');
      canvas.width = 72;
      canvas.height = 46;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Frame
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 72, 46);

        // Gold border
        ctx.strokeStyle = '#f1c40f';
        ctx.lineWidth = 2;
        ctx.strokeRect(2, 2, 68, 42);

        // Background
        ctx.fillStyle = '#0a192f';
        ctx.fillRect(4, 4, 64, 38);

        // Text
        ctx.fillStyle = '#f1c40f';
        ctx.font = 'bold 7px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('THENNAKOON', 36, 14);

        ctx.fillStyle = '#00b894';
        ctx.font = 'bold 6px Arial';
        ctx.fillText('SRI LANKA TOURS', 36, 23);

        ctx.fillStyle = '#ffffff';
        ctx.font = '5px Arial';
        ctx.fillText('Book Your Trip 🇱🇰', 36, 34);

        this.textures.addCanvas('billboard_thennakoon_1', canvas);
      }
    }

    // THENNAKOON TOURS BILLBOARD 2 (Kandy Royal City Tour)
    {
      const canvas = document.createElement('canvas');
      canvas.width = 72;
      canvas.height = 46;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 72, 46);

        ctx.strokeStyle = '#00b894';
        ctx.lineWidth = 2;
        ctx.strokeRect(2, 2, 68, 42);

        ctx.fillStyle = '#132a48';
        ctx.fillRect(4, 4, 64, 38);

        ctx.fillStyle = '#f1c40f';
        ctx.font = 'bold 7px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('EXPLORE KANDY', 36, 14);

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 6px Arial';
        ctx.fillText('Temple of the Tooth', 36, 23);

        ctx.fillStyle = '#ffffff';
        ctx.font = '5px Arial';
        ctx.fillText('VIP Travel Fleet', 36, 34);

        this.textures.addCanvas('billboard_thennakoon_2', canvas);
      }
    }

    // SIGIRIYA BILLBOARD
    {
      const canvas = document.createElement('canvas');
      canvas.width = 72;
      canvas.height = 46;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 72, 46);

        ctx.fillStyle = '#e67e22';
        ctx.fillRect(4, 4, 64, 38);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 7px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('VISIT SIGIRIYA 🏰', 36, 16);

        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 6px Arial';
        ctx.fillText('Thennakoon Tours', 36, 28);

        this.textures.addCanvas('billboard_sigiriya', canvas);
      }
    }

    // SRI LANKA SIGNBOARDS
    // ELEPHANT CROSSING SIGN
    {
      const canvas = document.createElement('canvas');
      canvas.width = 36;
      canvas.height = 36;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Yellow Diamond Warning Sign
        ctx.save();
        ctx.translate(18, 18);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-12, -12, 24, 24);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.strokeRect(-11, -11, 22, 22);
        ctx.restore();

        ctx.fillStyle = '#0f172a';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🐘', 18, 18);

        this.textures.addCanvas('sign_elephant', canvas);
      }
    }

    // RAILWAY CROSSING SIGN
    {
      const canvas = document.createElement('canvas');
      canvas.width = 36;
      canvas.height = 36;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.translate(18, 18);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-12, -12, 24, 24);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.strokeRect(-11, -11, 22, 22);
        ctx.restore();

        ctx.fillStyle = '#0f172a';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🚂', 18, 18);

        this.textures.addCanvas('sign_train', canvas);
      }
    }

    // SPEED 70 SIGN
    {
      const canvas = document.createElement('canvas');
      canvas.width = 32;
      canvas.height = 32;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(16, 16, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(16, 16, 12, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 11px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('70', 16, 16);

        this.textures.addCanvas('sign_speed', canvas);
      }
    }
  }

  // 5. ROAD TEXTURES & MARKINGS
  private generateRoadTextures(): void {
    // Road Asphalt Pattern
    {
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Deep Highway Asphalt
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, 0, 320, 64);

        // Asphalt grain noise
        ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
        for (let i = 0; i < 80; i++) {
          ctx.fillRect(Math.random() * 320, Math.random() * 64, 2, 2);
        }

        // Left & Right Shoulder Lines (Solid White)
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(10, 0, 4, 64);
        ctx.fillRect(306, 0, 4, 64);

        // Lane Separators (Dashed White / Yellow in center)
        // Lane 1 / Lane 2 separator (x = 85 relative to road)
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(80, 10, 3, 24);
        ctx.fillRect(80, 42, 3, 24);

        // Center Double Yellow Line (x = 160 relative to road)
        ctx.fillStyle = '#facc15';
        ctx.fillRect(158, 0, 2, 64);
        ctx.fillRect(162, 0, 2, 64);

        // Lane 3 / Lane 4 separator (x = 240 relative to road)
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(240, 10, 3, 24);
        ctx.fillRect(240, 42, 3, 24);

        this.textures.addCanvas('road_asphalt', canvas);
      }
    }

    // Red & White Road Curbs
    {
      const canvas = document.createElement('canvas');
      canvas.width = 12;
      canvas.height = 40;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(0, 0, 12, 20);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 20, 12, 20);
        this.textures.addCanvas('road_curb', canvas);
      }
    }
  }

  // 6. PARTICLES: SMOKE, SPARKLES, FOG
  private generateParticleTextures(): void {
    // Fog Particle
    {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
        grad.addColorStop(0, 'rgba(241, 245, 249, 0.45)');
        grad.addColorStop(0.6, 'rgba(241, 245, 249, 0.15)');
        grad.addColorStop(1, 'rgba(241, 245, 249, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(32, 32, 32, 0, Math.PI * 2);
        ctx.fill();
        this.textures.addCanvas('particle_fog', canvas);
      }
    }

    // Sparkle Particle
    {
      const canvas = document.createElement('canvas');
      canvas.width = 16;
      canvas.height = 16;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(8, 8, 5, 0, Math.PI * 2);
        ctx.fill();
        this.textures.addCanvas('particle_sparkle', canvas);
      }
    }
  }

  private drawRoundedRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    radius: number
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  private hexToRgba(hex: number, alpha = 1): string {
    const r = (hex >> 16) & 255;
    const g = (hex >> 8) & 255;
    const b = hex & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
}
