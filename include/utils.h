#ifndef UTILS_H
#define UTILS_H

#include "data_structures.h"

void clear_screen();
void print_header(const char *text);
void load_players_from_file(const char *filename, Node **head);

#endif
