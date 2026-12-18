#pragma once

#include <whb/log.h>
#include <whb/log_cafe.h>
#include <whb/log_udp.h>

#define DEBUG_FUNCTION_LINE(FMT, ...) do { \
    WHBLogPrintf("[%s] " FMT "", __FUNCTION__, ##__VA_ARGS__); \
} while (0)

#define DEBUG_FUNCTION_LINE_VERBOSE(FMT, ...) DEBUG_FUNCTION_LINE(FMT, ##__VA_ARGS__)
#define DEBUG_FUNCTION_LINE_ERR(FMT, ...) DEBUG_FUNCTION_LINE("[ERR] " FMT, ##__VA_ARGS__)
