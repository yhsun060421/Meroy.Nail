import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Img, staticFile } from 'remotion';

// ============================================
// Meroy.Nail 专业UI/UX设计系统
// 基于 Soft UI Evolution + Playfair Display + Inter
// ============================================

// 品牌颜色 - Soft UI Evolution 风格
const BRAND_COLORS = {
  primary: '#EC4899',
  primaryLight: '#F9A8D4',
  primaryDark: '#BE185D',
  secondary: '#F9A8D4',
  tertiary: '#FBCFE8',
  accent: '#8B5CF6',
  accentLight: '#A78BFA',
  background: '#FDF2F8',
  backgroundAlt: '#FCE7F3',
  text: '#831843',
  textMuted: '#BE185D',
  textLight: '#EC4899',
  white: '#FFFFFF',
  overlay: 'rgba(253, 242, 248, 0.9)',
  shadowPink: 'rgba(236, 72, 153, 0.15)',
  shadowPurple: 'rgba(139, 92, 246, 0.12)',
};

// 场景时长配置 (30fps)
const SCENE_DURATIONS = {
  intro: 90,
  problem: 120,
  solution: 150,
  features: 250,
  showcase: 200,
  outro: 120,
};

const TOTAL_DURATION = Object.values(SCENE_DURATIONS).reduce((a, b) => a + b, 0);

const SPRING_CONFIG = {
  smooth: { damping: 200, stiffness: 150, mass: 1 },
  snappy: { damping: 20, stiffness: 200, mass: 0.8 },
  bouncy: { damping: 8, stiffness: 100, mass: 1.2 },
};

// ============================================
// 弥散渐变背景组件
// ============================================

interface GradientBackgroundProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  opacity?: number;
  progress?: number;
  variant?: 'default' | 'accent' | 'subtle';
}

const GradientBackground: React.FC<GradientBackgroundProps> = ({
  children,
  style,
  opacity = 1,
  progress = 1,
  variant = 'default',
}) => {
  const getGradient = () => {
    switch (variant) {
      case 'accent':
        return `linear-gradient(135deg,
          rgba(139, 92, 246, ${0.2 * opacity * progress}) 0%,
          rgba(167, 139, 250, ${0.15 * opacity * progress}) 50%,
          rgba(253, 242, 248, ${0.5 * opacity * progress}) 100%)`;
      case 'subtle':
        return `linear-gradient(135deg,
          rgba(236, 72, 153, ${0.08 * opacity * progress}) 0%,
          rgba(249, 168, 212, ${0.1 * opacity * progress}) 50%,
          rgba(253, 242, 248, ${0.3 * opacity * progress}) 100%)`;
      default:
        return `linear-gradient(135deg,
          rgba(236, 72, 153, ${0.15 * opacity * progress}) 0%,
          rgba(249, 168, 212, ${0.12 * opacity * progress}) 50%,
          rgba(253, 242, 248, ${0.35 * opacity * progress}) 100%)`;
    }
  };

  const getShadow = () => {
    switch (variant) {
      case 'accent':
        return `0 4px 6px -1px ${BRAND_COLORS.shadowPurple}, 0 2px 4px -2px ${BRAND_COLORS.shadowPurple}, inset 0 1px 0 rgba(255, 255, 255, 0.9)`;
      case 'subtle':
        return `0 2px 4px -1px ${BRAND_COLORS.shadowPink}, 0 1px 2px -1px ${BRAND_COLORS.shadowPink}, inset 0 1px 0 rgba(255, 255, 255, 0.95)`;
      default:
        return `0 4px 6px -1px ${BRAND_COLORS.shadowPink}, 0 2px 4px -2px ${BRAND_COLORS.shadowPink}, inset 0 1px 0 rgba(255, 255, 255, 0.85)`;
    }
  };

  return (
    <div
      style={{
        background: getGradient(),
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRadius: '40px',
        padding: '56px',
        boxShadow: getShadow(),
        border: `1px solid rgba(236, 72, 153, ${0.15 * opacity * progress})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ============================================
// 手机边框组件 - 逼真的现代智能手机
// ============================================

interface PhoneFrameProps {
  children: React.ReactNode;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
}

const PhoneFrame: React.FC<PhoneFrameProps> = ({ children, width = 300, height = 600, style }) => {
  const frameWidth = width;
  const frameHeight = height;
  const borderRadius = 36;
  const borderWidth = 12;
  const notchWidth = 120;
  const notchHeight = 28;

  return (
    <div
      style={{
        position: 'relative',
        width: frameWidth,
        height: frameHeight,
        backgroundColor: '#1a1a1a',
        borderRadius: borderRadius,
        padding: borderWidth,
        boxShadow: `
          0 0 0 ${borderWidth}px #2d2d2d,
          0 25px 50px -12px rgba(0, 0, 0, 0.4),
          0 12px 24px -4px rgba(0, 0, 0, 0.3),
          inset 0 0 0 1px rgba(255, 255, 255, 0.1)
        `,
        ...style,
      }}
    >
      {/* 手机屏幕 */}
      <div
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: '#000',
          borderRadius: borderRadius - borderWidth / 2,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* 刘海区域 */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: notchWidth,
            height: notchHeight,
            backgroundColor: '#000',
            borderRadius: '0 0 16px 16px',
            zIndex: 10,
          }}
        >
          {/* 前置摄像头 */}
          <div
            style={{
              position: 'absolute',
              top: notchHeight / 2 - 6,
              right: 20,
              width: 10,
              height: 10,
              backgroundColor: '#1a1a2e',
              borderRadius: '50%',
              border: '1px solid #333',
            }}
          />
          {/* 听筒 */}
          <div
            style={{
              position: 'absolute',
              top: notchHeight / 2 - 3,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 40,
              height: 4,
              backgroundColor: '#1a1a2e',
              borderRadius: 2,
            }}
          />
        </div>

        {/* 内容区域 */}
        <div
          style={{
            width: '100%',
            height: '100%',
            position: 'relative',
          }}
        >
          {children}
        </div>

        {/* 底部指示条 */}
        <div
          style={{
            position: 'absolute',
            bottom: 8,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 100,
            height: 4,
            backgroundColor: 'rgba(255, 255, 255, 0.3)',
            borderRadius: 2,
          }}
        />
      </div>
    </div>
  );
};

// ============================================
// CTA 按钮组件
// ============================================

interface CTAPhysicalButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
}

const CTAPhysicalButton: React.FC<CTAPhysicalButtonProps> = ({ children, variant = 'primary' }) => {
  const getButtonStyle = () => {
    if (variant === 'primary') {
      return {
        background: `linear-gradient(135deg, ${BRAND_COLORS.accent} 0%, ${BRAND_COLORS.accentLight} 100%)`,
        boxShadow: '0 16px 56px rgba(139, 92, 246, 0.5)',
        padding: '28px 72px',
        borderRadius: '60px',
        fontSize: '36px',
      };
    }
    return {
      background: `linear-gradient(135deg, rgba(236, 72, 153, 0.1) 0%, rgba(249, 168, 212, 0.2) 100%)`,
      boxShadow: '0 8px 24px rgba(236, 72, 153, 0.3)',
      padding: '20px 48px',
      borderRadius: '32px',
      fontSize: '30px',
      border: `3px solid ${BRAND_COLORS.primary}`,
    };
  };

  return (
    <div
      style={{
        ...getButtonStyle(),
        color: variant === 'primary' ? BRAND_COLORS.white : BRAND_COLORS.primary,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        fontWeight: 600,
        letterSpacing: '0.5px',
      }}
    >
      {children}
    </div>
  );
};

// ============================================
// UI截图展示组件
// ============================================

interface UIShowcaseProps {
  imageSrc: string;
  label: string;
  desc: string;
  frameOffset: number;
  direction: 'left' | 'right';
  fps: number;
  phoneFrame?: boolean;
}

const UIShowcase: React.FC<UIShowcaseProps> = ({
  imageSrc,
  label,
  desc,
  frameOffset,
  direction,
  fps,
  phoneFrame = false,
}) => {
  const progress = spring({
    frame: frameOffset,
    fps,
    config: SPRING_CONFIG.smooth,
  });

  const slideDistance = 100;
  const translateX = interpolate(progress, [0, 1], direction === 'left' ? [-slideDistance, 0] : [slideDistance, 0]);
  const scale = interpolate(progress, [0, 1], [0.9, 1]);

  const content = (
    <div
      style={{
        opacity: progress,
        transform: `translateX(${translateX}px) scale(${scale})`,
      }}
    >
      <GradientBackground>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h3
            style={{
              fontSize: '32px',
              fontWeight: 600,
              color: BRAND_COLORS.primaryDark,
              marginBottom: '8px',
              fontFamily: 'Playfair Display, serif',
            }}
          >
            {label}
          </h3>
          <p
                      style={{
                        fontSize: '40px',
              color: BRAND_COLORS.text,
              margin: 0,
            }}
          >
            {desc}
          </p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          {phoneFrame ? (
            <PhoneFrame width={240} height={480}>
              <Img
                src={staticFile(imageSrc)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            </PhoneFrame>
          ) : (
            <div
              style={{
                width: '280px',
                height: '480px',
                borderRadius: '16px',
                overflow: 'hidden',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
                border: '4px solid #fff',
              }}
            >
              <Img
                src={staticFile(imageSrc)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            </div>
          )}
        </div>
      </GradientBackground>
    </div>
  );

  return content;
};

// ============================================
// 主 Composition 组件
// ============================================

const Composition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const introEnd = SCENE_DURATIONS.intro;
  const problemEnd = introEnd + SCENE_DURATIONS.problem;
  const solutionEnd = problemEnd + SCENE_DURATIONS.solution;
  const featuresEnd = solutionEnd + SCENE_DURATIONS.features;
  const showcaseEnd = featuresEnd + SCENE_DURATIONS.showcase;

  const createSpring = (frameOffset: number, config = SPRING_CONFIG.smooth) => {
    return spring({ frame: frame - frameOffset, fps, config });
  };

  // 开场动画
  const introTitleSpring = createSpring(0);
  const introSubtitleSpring = createSpring(15);

  // 问题场景动画
  const problemTitleSpring = createSpring(introEnd);
  const problemCard1Spring = createSpring(introEnd + 15);
  const problemCard2Spring = createSpring(introEnd + 30);
  const problemCard3Spring = createSpring(introEnd + 45);

  // 解决方案动画
  const solutionTitleSpring = createSpring(problemEnd);
  const solutionImgSpring = createSpring(problemEnd + 20);

  // 核心功能动画
  const featuresTitleSpring = createSpring(solutionEnd);
  const featureCard1Spring = createSpring(solutionEnd + 20);
  const featureCard2Spring = createSpring(solutionEnd + 40);
  const featureCard3Spring = createSpring(solutionEnd + 60);
  const featureCard4Spring = createSpring(solutionEnd + 80);

  // 展示场景动画
  const showcaseTitleSpring = createSpring(featuresEnd);
  const showcaseLeftSpring = createSpring(featuresEnd + 20);
  const showcaseRightSpring = createSpring(featuresEnd + 50);

  // 结尾动画
  const outroTitleSpring = createSpring(showcaseEnd);
  const outroSubtitleSpring = createSpring(showcaseEnd + 15);
  const outroButtonSpring = createSpring(showcaseEnd + 30);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BRAND_COLORS.background,
        overflow: 'hidden',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      {/* 背景装饰 */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `
            radial-gradient(ellipse at 20% 20%, rgba(236, 72, 153, 0.08) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 80%, rgba(139, 92, 246, 0.06) 0%, transparent 50%),
            radial-gradient(ellipse at 50% 50%, rgba(249, 168, 212, 0.05) 0%, transparent 70%)
          `,
          pointerEvents: 'none',
        }}
      />

      {/* 场景 1: 开场 */}
      <AbsoluteFill
        style={{
          opacity: interpolate(frame, [0, introEnd - 10, introEnd], [1, 1, 0]),
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            padding: '48px 32px',
          }}
        >
          <div
            style={{
              opacity: introTitleSpring,
              transform: `scale(${interpolate(introTitleSpring, [0, 1], [0.85, 1])})`,
              marginBottom: '32px',
            }}
          >
            <GradientBackground variant="accent" style={{ textAlign: 'center' }}>
              <h1
                style={{
                  fontSize: '96px',
                  fontWeight: 700,
                  color: BRAND_COLORS.primary,
                  margin: 0,
                  letterSpacing: '2px',
                  fontFamily: 'Playfair Display, serif',
                }}
              >
                Meroy.Nail
              </h1>
            </GradientBackground>
          </div>

          <div
            style={{
              opacity: introSubtitleSpring,
              transform: `translateY(${interpolate(introSubtitleSpring, [0, 1], [30, 0])}px)`,
            }}
          >
            <GradientBackground variant="subtle" style={{ textAlign: 'center' }}>
              <p
                style={{
                  fontSize: '42px',
                  color: BRAND_COLORS.text,
                  margin: 0,
                  lineHeight: 1.6,
                  fontWeight: 400,
                }}
              >
                专业美甲服务，一键预约，轻松美丽
              </p>
            </GradientBackground>
          </div>
        </div>
      </AbsoluteFill>

      {/* 场景 2: 问题场景 */}
      <AbsoluteFill
        style={{
          opacity: interpolate(
            frame,
            [introEnd, introEnd + 10, problemEnd - 10, problemEnd],
            [0, 1, 1, 0]
          ),
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            padding: '48px 32px',
          }}
        >
          <div
            style={{
              opacity: problemTitleSpring,
              transform: `translateY(${interpolate(problemTitleSpring, [0, 1], [25, 0])}px)`,
              marginBottom: '48px',
            }}
          >
            <GradientBackground style={{ textAlign: 'center' }}>
              <h2
                style={{
                  fontSize: '84px',
                  fontWeight: 700,
                  color: BRAND_COLORS.text,
                  margin: 0,
                  fontFamily: 'Playfair Display, serif',
                }}
              >
                美甲预约的烦恼
              </h2>
            </GradientBackground>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '24px',
              width: '100%',
              maxWidth: '900px',
            }}
          >
            {[
              { title: '电话占线', desc: '高峰期电话难打通，预约困难' },
              { title: '时间不确定', desc: '无法实时了解可用时间' },
              { title: '信息不透明', desc: '价格和服务项目不够清晰' },
            ].map((item, index) => {
              const cardSpring = [problemCard1Spring, problemCard2Spring, problemCard3Spring][index];
              const slideDirection = index % 2 === 0 ? 'left' : 'right';

              return (
                <div
                  key={index}
                  style={{
                    opacity: cardSpring,
                    transform: `translateX(${interpolate(
                      cardSpring,
                      [0, 1],
                      slideDirection === 'left' ? [-50, 0] : [50, 0]
                    )}px)`,
                  }}
                >
                  <GradientBackground variant="subtle">
                    <h3
                      style={{
                        fontSize: '80px',
                        fontWeight: 600,
                        color: BRAND_COLORS.primaryDark,
                        marginBottom: '12px',
                      }}
                    >
                      {item.title}
                    </h3>
                    <p
                      style={{
                        fontSize: '36px',
                        color: BRAND_COLORS.text,
                        margin: 0,
                        fontWeight: 400,
                      }}
                    >
                      {item.desc}
                    </p>
                  </GradientBackground>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>

      {/* 场景 3: 解决方案 - 展示小程序界面 */}
      <AbsoluteFill
        style={{
          opacity: interpolate(
            frame,
            [problemEnd, problemEnd + 10, solutionEnd - 10, solutionEnd],
            [0, 1, 1, 0]
          ),
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            padding: '48px 32px',
          }}
        >
          <div
            style={{
              opacity: solutionTitleSpring,
              transform: `scale(${interpolate(solutionTitleSpring, [0, 1], [0.9, 1])})`,
              marginBottom: '48px',
            }}
          >
            <GradientBackground variant="accent" style={{ textAlign: 'center' }}>
              <h2
                style={{
                  fontSize: '84px',
                  fontWeight: 700,
                  color: BRAND_COLORS.accent,
                  margin: 0,
                  fontFamily: 'Playfair Display, serif',
                }}
              >
                Meroy.Nail 解决方案
              </h2>
            </GradientBackground>
          </div>

          <div
            style={{
              opacity: solutionImgSpring,
              transform: `translateY(${interpolate(solutionImgSpring, [0, 1], [40, 0])}px) scale(${interpolate(
                solutionImgSpring,
                [0, 1],
                [0.9, 1]
              )})`,
            }}
          >
            <GradientBackground>
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <h3
                  style={{
                    fontSize: '56px',
                    fontWeight: 600,
                    color: BRAND_COLORS.primaryDark,
                    marginBottom: '8px',
                    fontFamily: 'Playfair Display, serif',
                  }}
                >
                  微信小程序
                </h3>
                <p
                  style={{
                    fontSize: '32px',
                    color: BRAND_COLORS.text,
                    margin: 0,
                  }}
                >
                  一键预约，随时随地管理您的美甲服务
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '60px' }}>
                {/* 小程序图标 */}
                <div style={{ textAlign: 'center' }}>
                  <div
                    style={{
                      width: '200px',
                      height: '200px',
                      borderRadius: '40px',
                      background: `linear-gradient(135deg, ${BRAND_COLORS.primary} 0%, ${BRAND_COLORS.secondary} 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '20px',
                      boxShadow: `0 16px 40px ${BRAND_COLORS.shadowPink}`,
                    }}
                  >
                    <Img
                      src={staticFile('icon.png')}
                      style={{
                        width: '140px',
                        height: '140px',
                        objectFit: 'contain',
                      }}
                    />
                  </div>
                  <p style={{ fontSize: '30px', color: BRAND_COLORS.textMuted }}>小程序图标</p>
                </div>

                {/* 小程序二维码 */}
                <div style={{ textAlign: 'center' }}>
                  <div
                    style={{
                      width: '200px',
                      height: '200px',
                      borderRadius: '32px',
                      backgroundColor: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '20px',
                      boxShadow: '0 12px 32px rgba(0, 0, 0, 0.15)',
                      border: '4px solid #f0f0f0',
                    }}
                  >
                    <Img
                      src={staticFile('QR.jpg')}
                      style={{
                        width: '160px',
                        height: '160px',
                        objectFit: 'contain',
                      }}
                    />
                  </div>
                  <p style={{ fontSize: '30px', color: BRAND_COLORS.textMuted }}>扫码使用</p>
                </div>
              </div>
            </GradientBackground>
          </div>
        </div>
      </AbsoluteFill>

      {/* 场景 4: 核心功能 */}
      <AbsoluteFill
        style={{
          opacity: interpolate(
            frame,
            [solutionEnd, solutionEnd + 10, featuresEnd - 10, featuresEnd],
            [0, 1, 1, 0]
          ),
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            padding: '48px 32px',
          }}
        >
          <div
            style={{
              opacity: featuresTitleSpring,
              transform: `translateY(${interpolate(featuresTitleSpring, [0, 1], [25, 0])}px)`,
              marginBottom: '48px',
            }}
          >
            <GradientBackground style={{ textAlign: 'center' }}>
              <h2
                style={{
                  fontSize: '84px',
                  fontWeight: 700,
                  color: BRAND_COLORS.primary,
                  margin: 0,
                  fontFamily: 'Playfair Display, serif',
                }}
              >
                核心功能
              </h2>
            </GradientBackground>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '24px',
              width: '100%',
              maxWidth: '900px',
            }}
          >
            {[
              { title: '在线预约', desc: '选择日期和时间，一键完成预约', icon: '📅' },
              { title: '作品展示', desc: '浏览最新美甲作品，找到心仪款式', icon: '💅' },
              { title: '会员系统', desc: '享受会员专属优惠和积分奖励', icon: '👑' },
              { title: '门店信息', desc: '查看门店地址、营业时间和联系方式', icon: '📍' },
            ].map((feature, index) => {
              const cardSpring = [featureCard1Spring, featureCard2Spring, featureCard3Spring, featureCard4Spring][index];

              return (
                <div
                  key={index}
                  style={{
                    opacity: cardSpring,
                    transform: `translateY(${interpolate(cardSpring, [0, 1], [40, 0])}px) scale(${interpolate(
                      cardSpring,
                      [0, 1],
                      [0.9, 1]
                    )})`,
                  }}
                >
                  <GradientBackground style={{ textAlign: 'center' }}>
                    <div
                      style={{
                        fontSize: '64px',
                        marginBottom: '16px',
                      }}
                    >
                      {feature.icon}
                    </div>
                    <h3
                      style={{
                        fontSize: '48px',
                        fontWeight: 600,
                        color: BRAND_COLORS.primaryDark,
                        marginBottom: '12px',
                      }}
                    >
                      {feature.title}
                    </h3>
                    <p
                      style={{
                        fontSize: '28px',
                        color: BRAND_COLORS.text,
                        margin: 0,
                        fontWeight: 400,
                      }}
                    >
                      {feature.desc}
                    </p>
                  </GradientBackground>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>

      {/* 场景 5: 产品展示 - UI截图 */}
      <AbsoluteFill
        style={{
          opacity: interpolate(
            frame,
            [featuresEnd, featuresEnd + 10, showcaseEnd - 10, showcaseEnd],
            [0, 1, 1, 0]
          ),
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            padding: '48px 32px',
          }}
        >
          <div
            style={{
              opacity: showcaseTitleSpring,
              transform: `scale(${interpolate(showcaseTitleSpring, [0, 1], [0.9, 1])})`,
              marginBottom: '48px',
            }}
          >
            <GradientBackground variant="accent" style={{ textAlign: 'center' }}>
              <h2
                style={{
                  fontSize: '84px',
                  fontWeight: 700,
                  color: BRAND_COLORS.accent,
                  margin: 0,
                  fontFamily: 'Playfair Display, serif',
                }}
              >
                产品界面展示
              </h2>
            </GradientBackground>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '64px',
              width: '100%',
              maxWidth: '1200px',
              justifyContent: 'center',
            }}
          >
            {/* 左侧 - 我的页面 */}
            <div
              style={{
                opacity: showcaseLeftSpring,
                transform: `translateX(${interpolate(showcaseLeftSpring, [0, 1], [-80, 0])}px) scale(${interpolate(
                  showcaseLeftSpring,
                  [0, 1],
                  [0.9, 1]
                )})`,
              }}
            >
              <GradientBackground>
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <h3
                    style={{
                      fontSize: '40px',
                      fontWeight: 600,
                      color: BRAND_COLORS.primaryDark,
                      marginBottom: '6px',
                      fontFamily: 'Playfair Display, serif',
                    }}
                  >
                    会员中心
                  </h3>
                  <p style={{ fontSize: '22px', color: BRAND_COLORS.textMuted }}>
                    个人中心 · 会员权益 · 预约记录
                  </p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <PhoneFrame width={320} height={640}>
                    <Img
                      src={staticFile('my_account.jpg')}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  </PhoneFrame>
                </div>
              </GradientBackground>
            </div>

            {/* 右侧 - 作品页面 */}
            <div
              style={{
                opacity: showcaseRightSpring,
                transform: `translateX(${interpolate(showcaseRightSpring, [0, 1], [80, 0])}px) scale(${interpolate(
                  showcaseRightSpring,
                  [0, 1],
                  [0.9, 1]
                )})`,
              }}
            >
              <GradientBackground>
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <h3
                    style={{
                      fontSize: '40px',
                      fontWeight: 600,
                      color: BRAND_COLORS.primaryDark,
                      marginBottom: '6px',
                      fontFamily: 'Playfair Display, serif',
                    }}
                  >
                    作品展示
                  </h3>
                  <p style={{ fontSize: '22px', color: BRAND_COLORS.textMuted }}>
                    最新作品 · 款式分类 · 灵感发现
                  </p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <PhoneFrame width={320} height={640}>
                    <Img
                      src={staticFile('works.jpg')}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  </PhoneFrame>
                </div>
              </GradientBackground>
            </div>
          </div>
        </div>
      </AbsoluteFill>

      {/* 场景 6: 结尾 */}
      <AbsoluteFill
        style={{
          opacity: interpolate(frame, [showcaseEnd, showcaseEnd + 10], [0, 1]),
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            padding: '64px 48px',
          }}
        >
          <div
            style={{
              opacity: outroTitleSpring,
              transform: `scale(${interpolate(outroTitleSpring, [0, 1], [0.85, 1])})`,
              marginBottom: '48px',
            }}
          >
            <GradientBackground variant="accent" style={{ textAlign: 'center' }}>
              <h2
                style={{
                  fontSize: '96px',
                  fontWeight: 700,
                  color: BRAND_COLORS.primary,
                  margin: 0,
                  fontFamily: 'Playfair Display, serif',
                }}
              >
                Meroy.Nail
              </h2>
            </GradientBackground>
          </div>

          <div
            style={{
              opacity: outroSubtitleSpring,
              transform: `translateY(${interpolate(outroSubtitleSpring, [0, 1], [30, 0])}px)`,
              marginBottom: '64px',
            }}
          >
            <GradientBackground variant="subtle" style={{ textAlign: 'center' }}>
              <p
                style={{
                  fontSize: '48px',
                  color: BRAND_COLORS.text,
                  margin: 0,
                  fontFamily: 'Playfair Display, serif',
                }}
              >
                让美丽触手可及
              </p>
            </GradientBackground>
          </div>

          <div
            style={{
              opacity: outroButtonSpring,
              transform: `scale(${interpolate(outroButtonSpring, [0, 1], [0.85, 1])})`,
            }}
          >
            <CTAPhysicalButton variant="primary">立即体验</CTAPhysicalButton>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export default Composition;