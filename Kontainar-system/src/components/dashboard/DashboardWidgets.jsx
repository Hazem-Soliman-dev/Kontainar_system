import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Box,
  Typography,
  Stack,
  Avatar,
  Chip,
  LinearProgress,
  useTheme,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
} from '@mui/icons-material';

/**
 * StatsCard Component
 * Displays a statistic with trend indicator
 */

export const StatsCard = ({
  title,
  value,
  change,
  changeType = 'increase', // 'increase' | 'decrease' | 'neutral'
  icon,
  color = 'primary',
  subtitle,
  loading = false,
}) => {
  const theme = useTheme();

  const getTrendColor = () => {
    if (changeType === 'increase') return 'success.main';
    if (changeType === 'decrease') return 'error.main';
    return 'text.secondary';
  };

  const TrendIcon = changeType === 'increase' ? TrendingUpIcon : TrendingDownIcon;

  return (
    <Card sx={{ height: '100%', borderRadius: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              {title}
            </Typography>
            {loading ? (
              <Box sx={{ width: 100 }}>
                <LinearProgress />
              </Box>
            ) : (
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
                {value}
              </Typography>
            )}
            {change && (
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <TrendIcon sx={{ fontSize: 16, color: getTrendColor() }} />
                <Typography variant="body2" sx={{ color: getTrendColor(), fontWeight: 600 }}>
                  {change}
                </Typography>
                {subtitle && (
                  <Typography variant="caption" color="text.secondary">
                    {subtitle}
                  </Typography>
                )}
              </Stack>
            )}
          </Box>
          {icon && (
            <Avatar
              sx={{
                width: 56,
                height: 56,
                bgcolor: `${color}.lighter`,
                color: `${color}.main`,
              }}
            >
              {icon}
            </Avatar>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

/**
 * ProgressCard Component
 * Displays progress towards a goal
 */

export const ProgressCard = ({
  title,
  current,
  target,
  unit = '',
  color = 'primary',
  showPercentage = true,
}) => {
  const percentage = Math.min((current / target) * 100, 100);

  return (
    <Card sx={{ height: '100%', borderRadius: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {title}
        </Typography>
        <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 1 }}>
          <Typography variant="h5" fontWeight={700}>
            {current.toLocaleString('ar-EG')} {unit}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            من {target.toLocaleString('ar-EG')} {unit}
          </Typography>
        </Stack>
        <LinearProgress
          variant="determinate"
          value={percentage}
          color={color}
          sx={{
            height: 8,
            borderRadius: 4,
            bgcolor: `${color}.lighter`,
          }}
        />
        {showPercentage && (
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            {percentage.toFixed(1)}% مكتمل
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

/**
 * ActivityCard Component
 * Displays recent activities
 */

export const ActivityCard = ({
  title = 'النشاط الأخير',
  activities = [],
  maxItems = 5,
}) => {
  const theme = useTheme();

  const getActivityColor = (type) => {
    switch (type) {
      case 'order': return 'primary';
      case 'product': return 'success';
      case 'user': return 'info';
      case 'payment': return 'warning';
      default: return 'grey';
    }
  };

  return (
    <Card sx={{ height: '100%', borderRadius: 3 }}>
      <CardHeader
        title={title}
        titleTypographyProps={{ variant: 'h6', fontWeight: 700 }}
      />
      <CardContent sx={{ pt: 0 }}>
        <Stack spacing={2}>
          {activities.slice(0, maxItems).map((activity, index) => (
            <Stack key={index} direction="row" spacing={2} alignItems="center">
              <Avatar
                sx={{
                  width: 40,
                  height: 40,
                  bgcolor: `${getActivityColor(activity.type)}.lighter`,
                  color: `${getActivityColor(activity.type)}.main`,
                }}
              >
                {activity.icon}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" fontWeight={600}>
                  {activity.title}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {activity.time}
                </Typography>
              </Box>
              {activity.status && (
                <Chip
                  label={activity.status}
                  size="small"
                  color={getActivityColor(activity.type)}
                  variant="outlined"
                />
              )}
            </Stack>
          ))}
          {activities.length === 0 && (
            <Typography variant="body2" color="text.secondary" textAlign="center" py={3}>
              لا توجد أنشطة حديثة
            </Typography>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

/**
 * AlertCard Component
 * Displays important alerts/notifications
 */

export const AlertCard = ({
  alerts = [],
  maxItems = 3,
}) => {
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'error': return 'error';
      case 'warning': return 'warning';
      case 'info': return 'info';
      case 'success': return 'success';
      default: return 'primary';
    }
  };

  return (
    <Card sx={{ borderRadius: 3 }}>
      <CardHeader
        title="تنبيهات هامة"
        titleTypographyProps={{ variant: 'h6', fontWeight: 700 }}
      />
      <CardContent sx={{ pt: 0 }}>
        <Stack spacing={1}>
          {alerts.slice(0, maxItems).map((alert, index) => (
            <Box
              key={index}
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: `${getSeverityColor(alert.severity)}.lighter`,
                borderLeft: `4px solid`,
                borderColor: `${getSeverityColor(alert.severity)}.main`,
              }}
            >
              <Typography variant="body2" fontWeight={600}>
                {alert.title}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {alert.message}
              </Typography>
            </Box>
          ))}
          {alerts.length === 0 && (
            <Typography variant="body2" color="text.secondary" textAlign="center" py={2}>
              لا توجد تنبيهات
            </Typography>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default {
  StatsCard,
  ProgressCard,
  ActivityCard,
  AlertCard,
};
