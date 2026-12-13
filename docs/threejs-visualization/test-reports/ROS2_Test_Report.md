# ROS 2 and WebSocket Validation Report

Date: 7 December 2026

## Environment

- Host OS: Windows 11
- Environment: WSL2
- Ubuntu: 24.04.4 LTS
- ROS 2 Distribution: Jazzy
- Rosbridge Version: 2.7.1

## Test Results

| Test | Result |
|---|---|
| ROS 2 installation | PASS |
| C++ Publisher | PASS |
| Python Subscriber | PASS |
| Node discovery | PASS |
| Topic discovery | PASS |
| Message frequency | PASS |
| Rosbridge installation | PASS |
| WebSocket connection | PASS |
| Browser message reception | PASS |
| Dynamic HTML update | PASS |
| Connection termination | PASS |
| Test environment shutdown | PASS |

## Performance Measurements

- Average message frequency: 1.000 Hz
- Minimum message interval: 0.999 s
- Maximum message interval: 1.001 s
- Standard deviation: 0.00038 s
- Final measurement window: 12

## Communication Configuration

- Topic: /chatter
- Message type: std_msgs/msg/String
- WebSocket port: 9090
- HTTP port: 8080
- Server binding: 127.0.0.1

## Issues and Solutions

The initial browser connection from about:blank
was blocked by local network access checks.

A local HTTP test page was used successfully
without disabling browser security settings.

## Conclusion

Standalone ROS 2 to browser communication
was successfully validated.

## Limitations

- End-to-end latency was not measured.
- Long-term reliability was not evaluated.
- Three.js V4 and V5 remain unchanged.
- PX4 integration has not been implemented.
- Browser console changes were temporary.
