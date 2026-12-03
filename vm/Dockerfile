FROM docker.io/i386/alpine:3.21.0

ENV KERNEL=virt

RUN apk add --no-cache openrc alpine-base agetty alpine-conf linux-$KERNEL linux-firmware-none \
    bash less mandoc man-pages neovim fastfetch

RUN adduser -D -s /bin/bash -h /home/povilas.dronovas povilas.dronovas \
    && passwd -d povilas.dronovas \
    && passwd -d root

RUN sed -i '/^tty[0-9]/d' /etc/inittab \
    && echo 'ttyS0::respawn:/sbin/agetty --autologin povilas.dronovas -s ttyS0 115200 xterm-256color' >> /etc/inittab \
    && echo arch > /etc/hostname \
    && : > /etc/motd

RUN for i in devfs dmesg mdev hwdrivers; do rc-update add $i sysinit; done \
    && for i in modules sysctl hostname bootmisc; do rc-update add $i boot; done \
    && rc-update add local default \
    && rc-update add killprocs shutdown

RUN mkinitfs -F "base virtio 9p" $(cat /usr/share/kernel/$KERNEL/kernel.release)

COPY rootfs/ /

RUN chmod 755 /usr/local/bin/* /usr/local/sbin/* /etc/local.d/*.start \
    && chown -R povilas.dronovas:povilas.dronovas /home/povilas.dronovas
