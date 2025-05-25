import { useState, useEffect, useCallback, useMemo } from 'react';
import { audojiService } from '../services/api';
import type { Audoji } from '../components/AudojiCard';

export interface SearchFilters {
} 