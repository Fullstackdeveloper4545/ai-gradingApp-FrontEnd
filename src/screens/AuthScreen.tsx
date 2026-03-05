import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { authApi } from '../services/authApi';

type UserSession = {
  token: string;
  role: 'user' | 'admin';
  name: string;
};

type AuthScreenProps = {
  themeMode: 'light' | 'dark';
  initialMessage?: string;
  onLoginSuccess: (session: UserSession) => void;
};

type Portal = 'chooser' | 'user' | 'admin';
type UserMode =
  | 'entry'
  | 'signin'
  | 'register'
  | 'magicLink'
  | 'forgot'
  | 'otp'
  | 'changePassword';

export function AuthScreen({ themeMode, initialMessage, onLoginSuccess }: AuthScreenProps): React.JSX.Element {
  const isDark = themeMode === 'dark';
  const [portal, setPortal] = useState<Portal>('chooser');
  const [userMode, setUserMode] = useState<UserMode>('entry');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(initialMessage ?? '');
  const [error, setError] = useState('');

  const [loginEmail, setLoginEmail] = useState('');
  const [magicEmail, setMagicEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [adminId, setAdminId] = useState('graderadmin@gmail.com');
  const [adminPassword, setAdminPassword] = useState('');

  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showRegisterConfirmPassword, setShowRegisterConfirmPassword] = useState(false);
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);

  const clearFeedback = () => {
    setError('');
    setMessage('');
  };

  const withRequest = async (run: () => Promise<void>) => {
    clearFeedback();
    setLoading(true);
    try {
      await run();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const parseName = (fullName: string) => {
    const clean = fullName.trim().replace(/\s+/g, ' ');
    const parts = clean.split(' ').filter(Boolean);
    if (parts.length === 0) {
      return { firstName: '', lastName: '' };
    }
    if (parts.length === 1) {
      return { firstName: parts[0], lastName: '-' };
    }
    return { firstName: parts[0], lastName: parts.slice(1).join(' ') };
  };

  const onUserLogin = async () => {
    await withRequest(async () => {
      const payload = await authApi.login({ email: loginEmail, password: loginPassword });
      if (!payload.token) {
        throw new Error('Login token missing');
      }
      onLoginSuccess({
        token: payload.token,
        role: 'user',
        name: payload.data?.firstName || 'User',
      });
    });
  };

  const onRegister = async () => {
    await withRequest(async () => {
      const parsed = parseName(registerName);
      if (!parsed.firstName || !parsed.lastName) {
        throw new Error('Please enter full name');
      }

      const payload = await authApi.register({
        firstName: parsed.firstName,
        lastName: parsed.lastName,
        email: registerEmail,
        password: registerPassword,
        confirmPassword: registerConfirmPassword,
      });

      setMessage(payload.message);
      setLoginEmail(registerEmail);
      setLoginPassword('');
      setUserMode('signin');
    });
  };

  const onMagicLink = async () => {
    await withRequest(async () => {
      if (!magicEmail) {
        throw new Error('Please enter email first');
      }
      const payload = await authApi.requestMagicLink({ email: magicEmail });
      setMessage(payload.message);
    });
  };

  const onAdminLogin = async () => {
    await withRequest(async () => {
      const payload = await authApi.adminLogin({ adminId, password: adminPassword });
      if (!payload.token) {
        throw new Error('Admin token missing');
      }
      onLoginSuccess({ token: payload.token, role: 'admin', name: 'Admin' });
    });
  };

  const onSendOtp = async () => {
    await withRequest(async () => {
      const payload = await authApi.forgotPassword({ email: forgotEmail });
      setMessage(payload.message);
      setUserMode('otp');
    });
  };

  const onVerifyOtp = async () => {
    await withRequest(async () => {
      const payload = await authApi.verifyOtp({ email: forgotEmail, otp });
      if (!payload.resetToken) {
        throw new Error('Reset token missing');
      }
      setResetToken(payload.resetToken);
      setMessage('OTP verified. Set new password.');
      setUserMode('changePassword');
    });
  };

  const onChangePassword = async () => {
    await withRequest(async () => {
      const payload = await authApi.changePassword({
        email: forgotEmail,
        resetToken,
        password: newPassword,
        confirmPassword: confirmNewPassword,
      });
      setMessage(payload.message);
      setLoginEmail(forgotEmail);
      setLoginPassword('');
      setUserMode('signin');
    });
  };

  const onBack = () => {
    clearFeedback();
    if (portal === 'admin') {
      setPortal('chooser');
      return;
    }

    if (portal === 'user') {
      if (userMode === 'entry') {
        setPortal('chooser');
        return;
      }
      if (userMode === 'otp') {
        setUserMode('forgot');
        return;
      }
      if (userMode === 'changePassword') {
        setUserMode('otp');
        return;
      }
      if (userMode === 'magicLink') {
        setUserMode('signin');
        return;
      }
      setUserMode('entry');
    }
  };

  const headerText = useMemo(() => {
    if (portal === 'admin') {
      return 'Admin Portal';
    }
    if (userMode === 'signin') {
      return 'Welcome Back';
    }
    if (userMode === 'register') {
      return 'Create Account';
    }
    if (userMode === 'magicLink') {
      return 'Magic Link';
    }
    if (userMode === 'forgot') {
      return 'Forgot Password';
    }
    if (userMode === 'otp') {
      return 'Verify OTP';
    }
    if (userMode === 'changePassword') {
      return 'Change Password';
    }
    return 'PokéMarket';
  }, [portal, userMode]);

  if (portal === 'chooser') {
    return (
      <View style={[styles.chooserRoot, isDark && styles.chooserRootDark]}>
        <View style={styles.chooserLogoBox}>
          <Text style={styles.chooserLogoIcon}>✦</Text>
        </View>
        <Text style={[styles.chooserTitle, isDark && styles.textPrimaryDark]}>PokéMarket</Text>
        <Text style={[styles.chooserSubtitle, isDark && styles.textSecondaryDark]}>Choose your portal</Text>

        <Pressable
          style={[styles.portalButton, styles.portalButtonPrimary]}
          onPress={() => {
            setPortal('user');
            setUserMode('entry');
            clearFeedback();
          }}>
          <Text style={[styles.portalButtonText, styles.portalButtonTextPrimary]}>✦  User App</Text>
        </Pressable>

        <Pressable
          style={[styles.portalButton, styles.portalButtonSecondary, isDark && styles.portalButtonSecondaryDark]}
          onPress={() => {
            setPortal('admin');
            clearFeedback();
          }}>
          <Text
            style={[
              styles.portalButtonText,
              styles.portalButtonTextSecondary,
              isDark && styles.portalButtonTextSecondaryDark,
            ]}>
            ⛨  Admin Portal
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.root, isDark && styles.rootDark]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable style={styles.backRow} onPress={onBack}>
          <Text style={[styles.backArrow, isDark && styles.textPrimaryDark]}>←</Text>
        </Pressable>

        {portal === 'user' && userMode === 'entry' ? (
          <>
            <View style={styles.hero}>
              <View style={styles.heroIconBox}>
                <Text style={styles.heroIcon}>✦</Text>
              </View>
              <Text style={styles.heroTitle}>PokéMarket</Text>
              <Text style={styles.heroTagline}>
                The ultimate marketplace for Pokémon{`\n`}card collectors, traders & grading
              </Text>
            </View>

            <View style={styles.featureCard}>
              <View style={styles.featureIconBox}><Text style={styles.featureIcon}>◫</Text></View>
              <View>
                <Text style={styles.featureTitle}>Buy & Sell</Text>
                <Text style={styles.featureSubtitle}>Trade Pokémon cards instantly</Text>
              </View>
            </View>

            <View style={styles.featureCard}>
              <View style={styles.featureIconBox}><Text style={styles.featureIcon}>⌬</Text></View>
              <View>
                <Text style={styles.featureTitle}>Grade Cards</Text>
                <Text style={styles.featureSubtitle}>Professional grading service</Text>
              </View>
            </View>

            <View style={styles.featureCard}>
              <View style={styles.featureIconBox}><Text style={styles.featureIcon}>⛨</Text></View>
              <View>
                <Text style={styles.featureTitle}>Verified</Text>
                <Text style={styles.featureSubtitle}>Authentic cards guaranteed</Text>
              </View>
            </View>

            <Pressable style={[styles.bigAction, styles.bigActionPrimary]} onPress={() => setUserMode('register')}>
              <Text style={[styles.bigActionText, styles.bigActionTextPrimary]}>Create Account</Text>
            </Pressable>
            <Pressable style={[styles.bigAction, styles.bigActionSecondary]} onPress={() => setUserMode('signin')}>
              <Text style={[styles.bigActionText, styles.bigActionTextSecondary]}>Sign In</Text>
            </Pressable>
            <Text style={styles.guestText}>Continue as Guest</Text>
          </>
        ) : (
          <>
            <Text style={[styles.formTitle, isDark && styles.textPrimaryDark]}>{headerText}</Text>
            <Text style={[styles.formSubtitle, isDark && styles.textSecondaryDark]}>
              {portal === 'admin'
                ? 'Restricted access'
                : userMode === 'signin'
                  ? 'Sign in to your account'
                  : userMode === 'register'
                    ? 'Join the Pokémon card community'
                    : userMode === 'magicLink'
                      ? 'Sign in without a password'
                    : userMode === 'forgot'
                      ? 'Enter your email to reset your password'
                      : userMode === 'otp'
                        ? 'Enter OTP sent on email'
                        : 'Set your new password'}
            </Text>

            {portal === 'admin' && (
              <View style={styles.formBlock}>
                <Text style={[styles.label, isDark && styles.textPrimaryDark]}>Admin ID</Text>
                <TextInput
                  style={[styles.input, isDark && styles.inputDark]}
                  placeholder="Enter admin ID"
                  placeholderTextColor="#657A95"
                  value={adminId}
                  onChangeText={setAdminId}
                  autoCapitalize="none"
                />

                <Text style={[styles.label, isDark && styles.textPrimaryDark]}>Password</Text>
                <View style={styles.passwordWrap}>
                  <TextInput
                    style={[styles.input, styles.inputPassword, isDark && styles.inputDark]}
                    placeholder="••••••••"
                    placeholderTextColor="#657A95"
                    secureTextEntry={!showAdminPassword}
                    value={adminPassword}
                    onChangeText={setAdminPassword}
                  />
                  <Pressable style={styles.eyeButton} onPress={() => setShowAdminPassword((p) => !p)}>
                    <EyeIcon slashed={!showAdminPassword} />
                  </Pressable>
                </View>

                <Pressable style={styles.submitButton} onPress={onAdminLogin} disabled={loading}>
                  <Text style={styles.submitButtonText}>{loading ? 'Please wait...' : 'Sign In'}</Text>
                </Pressable>
              </View>
            )}

            {portal === 'user' && userMode === 'signin' && (
              <View style={styles.formBlock}>
                <Text style={[styles.label, isDark && styles.textPrimaryDark]}>Email</Text>
                <TextInput
                  style={[styles.input, isDark && styles.inputDark]}
                  placeholder="ash@pokemon.com"
                  placeholderTextColor="#657A95"
                  value={loginEmail}
                  onChangeText={setLoginEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />

                <View style={styles.passwordLabelRow}>
                  <Text style={[styles.label, isDark && styles.textPrimaryDark]}>Password</Text>
                  <Pressable onPress={() => setUserMode('forgot')}>
                    <Text style={styles.inlineLink}>Forgot?</Text>
                  </Pressable>
                </View>
                <View style={styles.passwordWrap}>
                  <TextInput
                    style={[styles.input, styles.inputPassword, isDark && styles.inputDark]}
                    placeholder="••••••••"
                    placeholderTextColor="#657A95"
                    secureTextEntry={!showLoginPassword}
                    value={loginPassword}
                    onChangeText={setLoginPassword}
                  />
                  <Pressable style={styles.eyeButton} onPress={() => setShowLoginPassword((p) => !p)}>
                    <EyeIcon slashed={!showLoginPassword} />
                  </Pressable>
                </View>

                <Pressable style={styles.submitButton} onPress={onUserLogin} disabled={loading}>
                  <Text style={styles.submitButtonText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
                </Pressable>

                <View style={styles.orRow}>
                  <View style={styles.orLine} />
                  <Text style={styles.orText}>or</Text>
                  <View style={styles.orLine} />
                </View>

                <Pressable
                  style={styles.magicButton}
                  onPress={() => {
                    clearFeedback();
                    setMagicEmail(loginEmail);
                    setUserMode('magicLink');
                  }}
                  disabled={loading}>
                  <Text style={styles.magicButtonText}>✦  Login with Magic Link</Text>
                </Pressable>

                <Pressable onPress={() => setUserMode('register')}>
                  <Text style={styles.bottomLink}>Don't have an account? <Text style={styles.bottomLinkBold}>Register</Text></Text>
                </Pressable>
              </View>
            )}

            {portal === 'user' && userMode === 'register' && (
              <View style={styles.formBlock}>
                <Text style={[styles.label, isDark && styles.textPrimaryDark]}>Full Name</Text>
                <TextInput
                  style={[styles.input, isDark && styles.inputDark]}
                  placeholder="Ash Ketchum"
                  placeholderTextColor="#657A95"
                  value={registerName}
                  onChangeText={setRegisterName}
                />

                <Text style={[styles.label, isDark && styles.textPrimaryDark]}>Email</Text>
                <TextInput
                  style={[styles.input, isDark && styles.inputDark]}
                  placeholder="ash@pokemon.com"
                  placeholderTextColor="#657A95"
                  value={registerEmail}
                  onChangeText={setRegisterEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />

                <Text style={[styles.label, isDark && styles.textPrimaryDark]}>Password</Text>
                <View style={styles.passwordWrap}>
                  <TextInput
                    style={[styles.input, styles.inputPassword, isDark && styles.inputDark]}
                    placeholder="••••••••"
                    placeholderTextColor="#657A95"
                    secureTextEntry={!showRegisterPassword}
                    value={registerPassword}
                    onChangeText={setRegisterPassword}
                  />
                  <Pressable style={styles.eyeButton} onPress={() => setShowRegisterPassword((p) => !p)}>
                    <EyeIcon slashed={!showRegisterPassword} />
                  </Pressable>
                </View>

                <Text style={[styles.label, isDark && styles.textPrimaryDark]}>Confirm Password</Text>
                <View style={styles.passwordWrap}>
                  <TextInput
                    style={[styles.input, styles.inputPassword, isDark && styles.inputDark]}
                    placeholder="••••••••"
                    placeholderTextColor="#657A95"
                    secureTextEntry={!showRegisterConfirmPassword}
                    value={registerConfirmPassword}
                    onChangeText={setRegisterConfirmPassword}
                  />
                  <Pressable
                    style={styles.eyeButton}
                    onPress={() => setShowRegisterConfirmPassword((p) => !p)}>
                    <EyeIcon slashed={!showRegisterConfirmPassword} />
                  </Pressable>
                </View>

                <Pressable style={styles.submitButton} onPress={onRegister} disabled={loading}>
                  <Text style={styles.submitButtonText}>{loading ? 'Registering...' : 'Register'}</Text>
                </Pressable>

                <Pressable onPress={() => setUserMode('signin')}>
                  <Text style={styles.bottomLink}>Already have an account? <Text style={styles.bottomLinkBold}>Sign In</Text></Text>
                </Pressable>
              </View>
            )}

            {portal === 'user' && userMode === 'forgot' && (
              <View style={styles.formBlock}>
                <Text style={[styles.label, isDark && styles.textPrimaryDark]}>Email</Text>
                <TextInput
                  style={[styles.input, isDark && styles.inputDark]}
                  placeholder="ash@pokemon.com"
                  placeholderTextColor="#657A95"
                  value={forgotEmail}
                  onChangeText={setForgotEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
                <Pressable style={styles.submitButton} onPress={onSendOtp} disabled={loading}>
                  <Text style={styles.submitButtonText}>
                    {loading ? 'Sending...' : 'Send Reset Link'}
                  </Text>
                </Pressable>
              </View>
            )}

            {portal === 'user' && userMode === 'magicLink' && (
              <View style={styles.formBlock}>
                <Text style={[styles.label, isDark && styles.textPrimaryDark]}>Email</Text>
                <TextInput
                  style={[styles.input, isDark && styles.inputDark]}
                  placeholder="ash@pokemon.com"
                  placeholderTextColor="#657A95"
                  value={magicEmail}
                  onChangeText={setMagicEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
                <Pressable style={styles.submitButton} onPress={onMagicLink} disabled={loading}>
                  <Text style={styles.submitButtonText}>
                    {loading ? 'Sending...' : 'Send Magic Link'}
                  </Text>
                </Pressable>
              </View>
            )}

            {portal === 'user' && userMode === 'otp' && (
              <View style={styles.formBlock}>
                <Text style={[styles.label, isDark && styles.textPrimaryDark]}>OTP</Text>
                <TextInput
                  style={[styles.input, isDark && styles.inputDark]}
                  placeholder="Enter OTP"
                  placeholderTextColor="#657A95"
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="number-pad"
                />
                <Pressable style={styles.submitButton} onPress={onVerifyOtp} disabled={loading}>
                  <Text style={styles.submitButtonText}>{loading ? 'Verifying...' : 'Verify OTP'}</Text>
                </Pressable>
              </View>
            )}

            {portal === 'user' && userMode === 'changePassword' && (
              <View style={styles.formBlock}>
                <Text style={[styles.label, isDark && styles.textPrimaryDark]}>New Password</Text>
                <View style={styles.passwordWrap}>
                  <TextInput
                    style={[styles.input, styles.inputPassword, isDark && styles.inputDark]}
                    placeholder="••••••••"
                    placeholderTextColor="#657A95"
                    secureTextEntry={!showNewPassword}
                    value={newPassword}
                    onChangeText={setNewPassword}
                  />
                  <Pressable style={styles.eyeButton} onPress={() => setShowNewPassword((p) => !p)}>
                    <EyeIcon slashed={!showNewPassword} />
                  </Pressable>
                </View>

                <Text style={[styles.label, isDark && styles.textPrimaryDark]}>Confirm Password</Text>
                <View style={styles.passwordWrap}>
                  <TextInput
                    style={[styles.input, styles.inputPassword, isDark && styles.inputDark]}
                    placeholder="••••••••"
                    placeholderTextColor="#657A95"
                    secureTextEntry={!showConfirmNewPassword}
                    value={confirmNewPassword}
                    onChangeText={setConfirmNewPassword}
                  />
                  <Pressable
                    style={styles.eyeButton}
                    onPress={() => setShowConfirmNewPassword((p) => !p)}>
                    <EyeIcon slashed={!showConfirmNewPassword} />
                  </Pressable>
                </View>

                <Pressable style={styles.submitButton} onPress={onChangePassword} disabled={loading}>
                  <Text style={styles.submitButtonText}>{loading ? 'Changing...' : 'Change Password'}</Text>
                </Pressable>
              </View>
            )}
          </>
        )}

        {loading && <ActivityIndicator color="#1399EB" style={styles.loader} />}
        {!!message && <Text style={styles.successText}>{message}</Text>}
        {!!error && <Text style={styles.errorText}>{error}</Text>}
      </ScrollView>
    </View>
  );
}

function EyeIcon({ slashed }: { slashed: boolean }): React.JSX.Element {
  return (
    <View style={styles.eyeIconWrap}>
      <View style={styles.eyeShape}>
        <View style={styles.eyePupil} />
      </View>
      {slashed && <View style={styles.eyeSlash} />}
    </View>
  );
}

const styles = StyleSheet.create({
  chooserRoot: {
    flex: 1,
    backgroundColor: '#EEF0F4',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 112,
  },
  chooserRootDark: {
    backgroundColor: '#101826',
  },
  chooserLogoBox: {
    width: 82,
    height: 82,
    borderRadius: 24,
    backgroundColor: '#1098E8',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1D9CEB',
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  chooserLogoIcon: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: '800',
    marginTop: -4,
  },
  chooserTitle: {
    marginTop: 20,
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '900',
    color: '#0C1730',
    letterSpacing: -0.8,
  },
  chooserSubtitle: {
    marginTop: 6,
    fontSize: 15,
    color: '#607089',
    marginBottom: 36,
  },
  portalButton: {
    width: '100%',
    borderRadius: 16,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  portalButtonPrimary: {
    backgroundColor: '#0F8DDC',
  },
  portalButtonSecondary: {
    borderWidth: 2,
    borderColor: '#D1D9E4',
    backgroundColor: '#F2F4F8',
  },
  portalButtonSecondaryDark: {
    backgroundColor: '#1B2638',
    borderColor: '#2E3E58',
  },
  portalButtonText: {
    fontSize: 18,
    fontWeight: '700',
  },
  portalButtonTextPrimary: {
    color: '#FFFFFF',
  },
  portalButtonTextSecondary: {
    color: '#0E1A30',
  },
  portalButtonTextSecondaryDark: {
    color: '#DCE7F5',
  },
  root: {
    flex: 1,
    backgroundColor: '#EEF0F4',
  },
  rootDark: {
    backgroundColor: '#0D1522',
  },
  textPrimaryDark: {
    color: '#E5EDF8',
  },
  textSecondaryDark: {
    color: '#A5B5CB',
  },
  content: {
    paddingHorizontal: 18,
    paddingBottom: 26,
  },
  backRow: {
    paddingTop: 14,
    paddingBottom: 16,
    width: 36,
  },
  backArrow: {
    fontSize: 26,
    color: '#101828',
    fontWeight: '700',
  },
  hero: {
    marginTop: 4,
    backgroundColor: '#0E1540',
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    alignItems: 'center',
    paddingTop: 34,
    paddingBottom: 30,
    marginHorizontal: -22,
    marginBottom: 22,
  },
  heroIconBox: {
    width: 78,
    height: 78,
    borderRadius: 22,
    backgroundColor: '#0EA3F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroIcon: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '800',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '900',
    marginTop: 18,
  },
  heroTagline: {
    marginTop: 10,
    color: '#D2DDF1',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9E2EC',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },
  featureIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#E5F4FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  featureIcon: {
    fontSize: 18,
    color: '#1098E8',
    fontWeight: '800',
  },
  featureTitle: {
    color: '#0D1B2F',
    fontWeight: '800',
    fontSize: 17,
    marginBottom: 2,
  },
  featureSubtitle: {
    color: '#5B6F86',
    fontSize: 13,
  },
  bigAction: {
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  bigActionPrimary: {
    backgroundColor: '#1297E8',
  },
  bigActionSecondary: {
    backgroundColor: '#F7F9FC',
    borderWidth: 1,
    borderColor: '#CBD8E6',
  },
  bigActionText: {
    fontSize: 19,
    fontWeight: '800',
  },
  bigActionTextPrimary: {
    color: '#FFFFFF',
  },
  bigActionTextSecondary: {
    color: '#0D1B2F',
  },
  guestText: {
    marginTop: 18,
    textAlign: 'center',
    color: '#61748C',
    fontSize: 14,
  },
  formTitle: {
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '900',
    color: '#0D1B2F',
    marginBottom: 6,
  },
  formSubtitle: {
    fontSize: 15,
    color: '#5E738D',
    marginBottom: 18,
  },
  formBlock: {
    gap: 10,
  },
  label: {
    color: '#0D1B2F',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 4,
  },
  passwordLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  inlineLink: {
    color: '#1297E8',
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD8E6',
    backgroundColor: '#F6F8FB',
    paddingHorizontal: 14,
    color: '#0D1B2F',
    fontSize: 15,
  },
  inputDark: {
    borderColor: '#2E3C55',
    backgroundColor: '#172132',
    color: '#E5EDF8',
  },
  passwordWrap: {
    position: 'relative',
  },
  inputPassword: {
    paddingRight: 56,
  },
  eyeButton: {
    position: 'absolute',
    right: 16,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  eyeIconWrap: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeShape: {
    width: 20,
    height: 12,
    borderWidth: 2,
    borderColor: '#5C6F86',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyePupil: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#5C6F86',
  },
  eyeSlash: {
    position: 'absolute',
    width: 24,
    height: 2,
    backgroundColor: '#5C6F86',
    transform: [{ rotate: '-35deg' }],
  },
  submitButton: {
    marginTop: 8,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#1297E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 19,
  },
  orRow: {
    marginTop: 18,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#CED8E4',
  },
  orText: {
    marginHorizontal: 12,
    color: '#667D96',
    fontSize: 13,
  },
  magicButton: {
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D0DBE7',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  magicButtonText: {
    color: '#0E1B31',
    fontWeight: '700',
    fontSize: 16,
  },
  bottomLink: {
    marginTop: 18,
    textAlign: 'center',
    color: '#5D738D',
    fontSize: 14,
  },
  bottomLinkBold: {
    color: '#1297E8',
    fontWeight: '700',
  },
  loader: {
    marginTop: 12,
  },
  successText: {
    marginTop: 10,
    color: '#0F6A3F',
    fontWeight: '600',
    fontSize: 14,
  },
  errorText: {
    marginTop: 10,
    color: '#B42318',
    fontWeight: '600',
    fontSize: 14,
  },
});
