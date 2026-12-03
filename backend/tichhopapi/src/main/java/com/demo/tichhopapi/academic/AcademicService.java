package com.demo.tichhopapi.academic;

import java.util.Map;
import com.demo.tichhopapi.api.ApiContract;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;

@Service
@Profile("academic & !finance")
public class AcademicService {

  private static final Map<String, Student> STUDENTS = Map.of(
      "B24DCCC001", new Student("B24DCCC001", "Nguyễn Văn An", "2006-05-14", "Nam",
          "D24CQCC01-B", "Công nghệ thông tin", "Đang học"),
      "B24DCCC002", new Student("B24DCCC002", "Trần Thị Bình", "2006-08-22", "Nữ",
          "D24CQCC01-B", "Công nghệ thông tin", "Đang học"),
      "B24DCCC003", new Student("B24DCCC003", "Lê Hoàng Cường", "2006-03-10", "Nam",
          "D24CQCC02-B", "Công nghệ thông tin", "Bảo lưu"),
      "B24DCCC004", new Student("B24DCCC004", "Phạm Minh Dung", "2006-11-09", "Nữ",
          "D24CQCC02-B", "Công nghệ thông tin", "Đang học"));

  public Student find(String studentId) {
    Student student = STUDENTS.get(studentId);
    if (student == null) {
      throw ApiContract.notFound(studentId);
    }
    return student;
  }

  public record Student(String studentId, String fullName, String dateOfBirth, String gender,
                        String className, String major, String academicStatus) {

  }
}
