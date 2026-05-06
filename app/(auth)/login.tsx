import React, { useState, useCallback } from 'react';
import { 
  View, 
  StyleSheet, 
  ScrollView, 
  KeyboardAvoidingView, 
  Platform,
} from 'react-native';
import { 
  Text, 
  TextInput, 
  Button, 
  SegmentedButtons, 
  Avatar, 
  HelperText,
  Surface,
} from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import { useAuthStore, LoginRole } from '@/features/auth/store/authStore';
import { apiClient } from '@/shared/services/api/apiClient';
import { Colors } from '@/core/config/theme';

const loginSchema = z.object({
  phone: z.string()
    .min(9, 'Numéro trop court')
    .max(9, 'Numéro trop long')
    .regex(/^7[0-9]{8}$/, 'Format invalide (ex: 77 123 45 67)'),
  password: z.string().min(6, 'Minimum 6 caractères'),
  role: z.enum(['ASC', 'MEDECIN', 'PHARMACIEN'] as const),
});

type LoginForm = z.infer<typeof loginSchema>;

const ROLES: { value: LoginRole; label: string }[] = [
  { value: 'ASC', label: 'ASC' },
  { value: 'MEDECIN', label: 'Médecin' },
  { value: 'PHARMACIEN', label: 'Pharmacien' },
];

export default function LoginScreen() {
  const { setAuth, setBiometricEnabled } = useAuthStore();
  const [secureText, setSecureText] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { phone: '', password: '', role: 'ASC' },
  });

  const selectedRole = watch('role');

  const onSubmit = useCallback(async (data: LoginForm) => {
    setLoading(true);
    setLoginError(null);
    
    try {
      const response = await apiClient.post('/api/auth/login/', {
        phone: `+221${data.phone}`,
        password: data.password,
        role: data.role,
      });

      const { user, access, refresh } = response.data;
      
      await SecureStore.setItemAsync('access_token', access);
      await SecureStore.setItemAsync('refresh_token', refresh);
      await SecureStore.setItemAsync('user_data', JSON.stringify(user));
      
      setAuth(user, access, refresh);
      router.replace('/(app)');
    } catch (error) {
      const axiosError = error as { response?: { data?: { detail?: string; message?: string } } };
      const message = axiosError.response?.data?.detail || 
                     axiosError.response?.data?.message || 
                     'Erreur de connexion. Vérifiez vos identifiants.';
      setLoginError(message);
    } finally {
      setLoading(false);
    }
  }, [setAuth]);

  const handleBiometric = useCallback(async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      if (!compatible) {
        setLoginError('L\'authentification biométrique n\'est pas disponible.');
        return;
      }

      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!enrolled) {
        setLoginError('Aucune empreinte digitale enregistrée.');
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Connexion biométrique Teranga Health',
        fallbackLabel: 'Utiliser le mot de passe',
        cancelLabel: 'Annuler',
        disableDeviceFallback: false,
      });

      if (result.success) {
        const refreshToken = await SecureStore.getItemAsync('refresh_token');
        if (!refreshToken) {
          setLoginError('Veuillez d\'abord vous connecter avec votre mot de passe.');
          return;
        }

        const response = await apiClient.post('/api/auth/refresh/', {
          refresh: refreshToken,
        });

        const { access, refresh, user } = response.data;
        await SecureStore.setItemAsync('access_token', access);
        await SecureStore.setItemAsync('refresh_token', refresh);
        
        setAuth(user, access, refresh);
        setBiometricEnabled(true);
        router.replace('/(app)');
      }
    } catch (error) {
      setLoginError('Échec de l\'authentification biométrique.');
    }
  }, [setAuth, setBiometricEnabled]);

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Surface style={styles.logoSurface} elevation={3}>
            <Avatar.Icon 
              size={64} 
              icon="shield-plus" 
              style={styles.logo}
              color={Colors.onPrimary}
            />
          </Surface>
          <Text variant="displayMedium" style={styles.title}>Teranga Health</Text>
          <Text variant="bodyLarge" style={styles.subtitle}>
            Soins accessibles, partout
          </Text>
        </View>

        {/* Role Selector */}
        <View style={styles.segmentContainer}>
          <SegmentedButtons
            value={selectedRole}
            onValueChange={(value) => setValue('role', value as LoginRole)}
            buttons={ROLES.map((role) => ({
              value: role.value,
              label: role.label,
              style: selectedRole === role.value ? styles.segmentActive : styles.segmentInactive,
              labelStyle: selectedRole === role.value ? styles.segmentTextActive : styles.segmentTextInactive,
            }))}
            style={styles.segmentButtons}
          />
          {errors.role && (
            <HelperText type="error" visible={!!errors.role}>
              {errors.role.message}
            </HelperText>
          )}
        </View>

        {/* Phone Input */}
        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, value, onBlur } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                mode="outlined"
                label="Numéro de téléphone"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                keyboardType="phone-pad"
                left={<TextInput.Affix text="+221 " textStyle={styles.prefix} />}
                error={!!errors.phone}
                style={styles.input}
                outlineColor={Colors.outline}
                activeOutlineColor={Colors.primary}
                disabled={loading}
                maxLength={9}
              />
              {errors.phone && (
                <HelperText type="error" visible={!!errors.phone}>
                  {errors.phone.message}
                </HelperText>
              )}
            </View>
          )}
        />

        {/* Password Input */}
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, value, onBlur } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                mode="outlined"
                label="Mot de passe"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                secureTextEntry={secureText}
                error={!!errors.password}
                style={styles.input}
                outlineColor={Colors.outline}
                activeOutlineColor={Colors.primary}
                disabled={loading}
                right={
                  <TextInput.Icon 
                    icon={secureText ? 'eye-off' : 'eye'} 
                    onPress={() => setSecureText(!secureText)}
                    color={Colors.onSurfaceVariant}
                  />
                }
              />
              {errors.password && (
                <HelperText type="error" visible={!!errors.password}>
                  {errors.password.message}
                </HelperText>
              )}
            </View>
          )}
        />

        {/* Global Error */}
        {loginError && (
          <HelperText type="error" visible={!!loginError} style={styles.globalError}>
            {loginError}
          </HelperText>
        )}

        {/* Biometric Button */}
        <Button
          mode="outlined"
          onPress={handleBiometric}
          icon="fingerprint"
          style={styles.biometricButton}
          textColor={Colors.primary}
          buttonColor={Colors.surface}
          disabled={loading}
        >
          Connexion biométrique
        </Button>

        {/* Login Button */}
        <Button
          mode="contained"
          onPress={handleSubmit(onSubmit)}
          loading={loading}
          disabled={loading}
          style={styles.loginButton}
          buttonColor={Colors.primary}
          textColor={Colors.onPrimary}
          contentStyle={styles.loginButtonContent}
          icon="login"
        >
          {loading ? 'Connexion...' : 'Se connecter'}
        </Button>

        {/* Forgot Password */}
        <Button
          mode="text"
          onPress={() => router.push('/(auth)/forgot-password')}
          textColor={Colors.primary}
          style={styles.forgotButton}
          disabled={loading}
        >
          Mot de passe oublié ?
        </Button>

        {/* Footer */}
        <View style={styles.footer}>
          <Text variant="labelSmall" style={styles.footerText}>
            © 2024 Teranga Health Systems
          </Text>
          <Text variant="labelSmall" style={styles.footerSubtext}>
            République du Sénégal
          </Text>
        </View>
      </ScrollView>

      {/* Help FAB - En dehors du ScrollView */}
      <View style={styles.helpContainer}>
        <Surface style={styles.helpSurface} elevation={3}>
          <Avatar.Icon 
            size={40} 
            icon="help" 
            style={styles.helpButton}
            color={Colors.onPrimary}
          />
        </Surface>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoSurface: {
    borderRadius: 20,
    marginBottom: 16,
    backgroundColor: Colors.primary,
  },
  logo: {
    backgroundColor: 'transparent',
  },
  title: {
    color: Colors.primary,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    color: Colors.onSurfaceVariant,
  },
  segmentContainer: {
    marginBottom: 24,
  },
  segmentButtons: {
    backgroundColor: Colors.surfaceVariant,
    borderRadius: 12,
  },
  segmentActive: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
  },
  segmentInactive: {
    backgroundColor: 'transparent',
    borderRadius: 12,
  },
  segmentTextActive: {
    color: Colors.onPrimary,
    fontWeight: '600',
  },
  segmentTextInactive: {
    color: Colors.onSurface,
  },
  inputContainer: {
    marginBottom: 16,
  },
  input: {
    backgroundColor: Colors.surface,
  },
  prefix: {
    color: Colors.onSurface,
    fontWeight: '500',
  },
  globalError: {
    textAlign: 'center',
    marginBottom: 12,
  },
  biometricButton: {
    marginBottom: 16,
    borderColor: Colors.primary,
    borderWidth: 1.5,
    borderRadius: 12,
  },
  loginButton: {
    marginBottom: 16,
    borderRadius: 12,
  },
  loginButtonContent: {
    height: 48,
  },
  forgotButton: {
    alignSelf: 'center',
  },
  helpContainer: {
    position: 'absolute',
    right: 24,
    bottom: 100,
  },
  helpSurface: {
    borderRadius: 16,
    backgroundColor: Colors.secondary,
  },
  helpButton: {
    backgroundColor: 'transparent',
  },
  footer: {
    marginTop: 'auto',
    alignItems: 'center',
    paddingTop: 32,
  },
  footerText: {
    color: Colors.onSurfaceVariant,
  },
  footerSubtext: {
    color: Colors.onSurfaceVariant,
    fontStyle: 'italic',
  },
});