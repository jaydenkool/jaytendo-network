#pragma once

class Config {
public:
    static void Init();

    // wups config items
    static bool connect_to_network;
    static bool show_startup_toast;

    // private storage
    static bool connect_to_network_storage;
    static bool show_startup_toast_storage;
};
